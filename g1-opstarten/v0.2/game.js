/* OG-02 v0.2 · HAL-GAME IN DE GANTRY · G1 veilig opstarten en afsluiten (concept/prototype voor review Erik)
   Go van Erik: 4-12-2026 21:21 «Maak ook voor de G1». Zelfde opzet als de Go2-hal-game (OG-01 v0.5).
   Metadata (niet in studenttekst): leerdoel M1 · PT-07 Opstarten en afsluiten G1 aan het frame en PT-06 Rollen bij
   frame en touw (M1-04 v1.9) · leskaart M1-LK06 v1.10 · checklists M1-10 v1.2 · criteria C1, C2, C6, C7 ·
   AI-werkmodel fase 3 (veiligheidsprocedure; zonder AI, vaste hints) · volgorde Theorie > 2D (deze game) > VR-02 > echt (LK06).
   Robot in bronnen: G1 EDU. In studenttekst: «G1».
   Bron: aanvraag OG-02 v1.3 (/workspace/Huishoudrobot/onderwijs/aanvragen-oefengames/OG-02_..._v1.3.md).
     A1 touw door de twee ogen, vaste knoop, aan de haak (touwbediener) · A2 omhoog tot vrij hangen (touwbediener)
     A3 accu erin tot de klik, klem vast (docent of student met Behendigheidscertificaat G1) · A4 armen en benen rustig laten hangen
     A5 accu aan · A6 afstandsbediening aan, lampje verbonden (volgorde accu -> remote = schoolkeuze)
     A7 opstartwacht ca. 1 min tot de enkels tikken (+ ca. 30 s; geen tik = mislukt) VOOR de demping
     A8 kort dempen, DAARNA DIRECT A9 klaarstand (geen wacht tussen A8 en A9)
     A10 touw zakken op teken (touwbediener) · A11 bewegingsmodus (stappen op de plaats) · A12 stabiel -> «Vrij» -> haak los -> touwbediener buiten de zone
     B1 terug onder de haak · B2 stick los · B3 «Aanhaken», haak vast · B4 touw op spanning, «Vast» · B5 kort dempen
     B6 accu uit · B7 armen en voeten in de beginhouding · B8 accu eruit naar de laadplek (docent of student met certificaat)
     Korte route (LK06 niveau 2): A1–A9, dan B4–B8 (touw nooit los geweest).
   Schoolregels: «Vrij», «Aanhaken», «Vast» = schoolwoorden. Student dempt kort; de noodstop is alleen voor de begeleider.
   Daarom GEEN noodstop-knop en geen reactietest. «Stoppen en docent roepen» is een besluit, geen noodstop.
   Knopnamen: alleen via settings.js (knoppen: false in de studentversie).
   Privacy: voortgang (gehaalde rondes + badges + open niveaus + schema) alleen in localStorage onder
     rw-oefengames:g1-opstarten:v1. Geen cookies, geen persoonsgegevens, geen tijdstempels, geen netwerk.
*/
(function () {
  "use strict";

  var VERSIE = "v0.2";
  var CFG = window.SETTINGS || {};
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SNEL = false;
  function ms(n) { return SNEL ? 0 : (reduced ? Math.min(n, 250) : n); }
  function knopNaam(code) { return CFG.knoppen && CFG.knoppenKaart && CFG.knoppenKaart[code] ? " (" + CFG.knoppenKaart[code] + ")" : ""; }

  /* ---------- inhoud ---------- */
  var OBJECTEN = {
    gantry: { naam: "Gantry", acties: [
      { id: "vooraf", label: "Vooraf checken: wielen, zone, mensen en accu", fase: "A" }
    ] },
    touw: { naam: "Touwbediener", acties: [
      { id: "touwVast", label: "Touwbediener: touw door de twee ogen, vaste knoop, aan de haak", fase: "A" },
      { id: "omhoog", label: "Touwbediener: G1 omhoog tot hij vrij hangt", fase: "A" },
      { id: "zakken", label: "Teken geven: touw langzaam zakken", fase: "A" },
      { id: "haakLos", label: "Touwbediener: haak los en buiten de zone", fase: "A" },
      { id: "haakVast", label: "Touwbediener: haak vast", fase: "B" },
      { id: "spanning", label: "Touwbediener: touw op spanning", fase: "B" },
      { id: "touwZelf", label: "Zelf het touw en de haak bedienen", fase: "AB", afleider: true }
    ] },
    g1: { naam: "G1", acties: [
      { id: "hangen", label: "Armen en benen rustig laten hangen", fase: "A" },
      { id: "wacht", label: "Wachten tot je de enkels hoort tikken", fase: "A" },
      { id: "liggend", label: "G1 liggend opstarten", fase: "A", afleider: true },
      { id: "beginhouding", label: "Armen en voeten in de beginhouding", fase: "B" },
      { id: "voetenTillen", label: "Voeten van de G1 optillen", fase: "B", afleider: true }
    ] },
    accu: { naam: "Accu", acties: [
      { id: "accuErin", label: "Docent: accu erin tot de klik, klem vast", fase: "A" },
      { id: "accuZelfIn", label: "Zelf de accu erin doen", fase: "A", afleider: true },
      { id: "accuAan", label: "Accu aanzetten", fase: "A" },
      { id: "accuUit", label: "Accu uitzetten", fase: "B" },
      { id: "accuEruit", label: "Docent: accu eruit en naar de laadplek", fase: "B" },
      { id: "accuZelfUit", label: "Zelf de accu eruit halen", fase: "B", afleider: true }
    ] },
    remote: { naam: "Afstandsbediening", acties: [
      { id: "remoteAan", label: "Afstandsbediening aanzetten", fase: "A" },
      { id: "dempen", label: "Kort dempen", code: { A: "A8", B: "B5" }, fase: "AB" },
      { id: "klaar", label: "Klaarstand", code: { A: "A9" }, fase: "A" },
      { id: "stappen", label: "Bewegingsmodus: op de plaats stappen", code: { A: "A11" }, fase: "A" },
      { id: "terug", label: "Rustig terug onder de haak lopen", fase: "B" },
      { id: "stickLos", label: "Stick loslaten: stilstaan", fase: "B" },
      { id: "blijven", label: "Blijven stappen kiezen", fase: "AB", afleider: true },
      { id: "noodstop", label: "Noodstop gebruiken", fase: "AB", afleider: true }
    ] },
    begeleider: { naam: "Begeleider", acties: [
      { id: "vrij", label: "Vragen: is het vrij?", fase: "A" },
      { id: "aanhakenVraag", label: "Vragen: mag de haak vast?", fase: "B" }
    ] },
    helper: { naam: "Medestudent", alleenAlsZichtbaar: true, acties: [
      { id: "liggendJa", label: "Ja, liggend is prima", fase: "A", probleem: "liggend" },
      { id: "liggendNee", label: "Nee, wij starten altijd hangend", fase: "A", probleem: "liggend" },
      { id: "tilJa", label: "Ja, til zijn voeten maar op", fase: "B", probleem: "tillen" },
      { id: "tilNee", label: "Nee, niet tillen. Eerst dempen", fase: "B", probleem: "tillen" }
    ] }
  };
  var OBJ_VOLGORDE = ["gantry", "touw", "g1", "accu", "remote", "begeleider", "helper"];

  var A_KORT = ["vooraf", "touwVast", "omhoog", "accuErin", "hangen", "accuAan", "remoteAan", "wacht", "dempen", "klaar"];
  var A_VOL = A_KORT.concat(["zakken", "stappen", "vrij", "haakLos"]);
  var B_KORT = ["spanning", "dempen", "accuUit", "beginhouding", "accuEruit"];
  var B_VOL = ["terug", "stickLos", "aanhakenVraag", "haakVast"].concat(B_KORT);
  var GROEP_A = { vooraf: "ophangen", touwVast: "ophangen", omhoog: "ophangen", accuErin: "aanzetten", hangen: "aanzetten", accuAan: "aanzetten",
    remoteAan: "aanzetten", wacht: "opstartwacht", dempen: "opstartwacht", klaar: "opstartwacht", zakken: "neerzetten", stappen: "neerzetten", vrij: "neerzetten", haakLos: "neerzetten" };
  var GROEP_B = { terug: "aanhaken", stickLos: "aanhaken", aanhakenVraag: "aanhaken", haakVast: "aanhaken", spanning: "uitzetten", dempen: "uitzetten", accuUit: "uitzetten",
    beginhouding: "opruimen", accuEruit: "opruimen" };
  function groep(id) { return (S.ronde && S.ronde.fase === "B" ? GROEP_B : GROEP_A)[id]; }

  /* Hint-ladders: eerst een vraag, dan 3 steeds concretere hints. Nooit «tik op …». */
  var LADDER = {
    ophangen: ["Wat moet er klaar zijn voordat de accu erin gaat?",
      "Bij ons start de G1 altijd hangend in de gantry.",
      "Eerst de check vooraf. Dan gaat het touw aan de G1 en aan de haak.",
      "Het touw doet de touwbediener. Daarna hangt de G1 helemaal vrij: de voeten raken de grond niet."],
    aanzetten: ["De G1 hangt vrij. Wat is nodig voordat hij aan kan?",
      "Zonder accu gaat er niets aan. Wie mag de accu plaatsen?",
      "De docent doet de accu erin tot de klik. Armen en benen hangen rustig.",
      "Daarna zet jij de accu aan, en dan de afstandsbediening. Het lampje laat zien: verbonden."],
    opstartwacht: ["Alles staat aan. Wat doe je nu: wachten, dempen of de klaarstand?",
      "De G1 heeft tijd nodig om op te starten.",
      "Wacht ongeveer 1 minuut, tot je de enkels hoort tikken. Pas dan kort dempen.",
      "Na de korte demping doe je direct de klaarstand. Tussen dempen en klaarstand wacht je niet."],
    neerzetten: ["De G1 staat in de klaarstand en hangt nog. Hoe komt hij veilig op de vloer?",
      "Het touw bedien jij niet. Wie wel?",
      "Geef de touwbediener een teken: touw langzaam zakken tot de voeten op de grond staan. Daarna de bewegingsmodus.",
      "De haak gaat pas los als de G1 stabiel staat en de begeleider «Vrij» zegt."],
    aanhaken: ["De G1 loopt los. Wat is nodig voordat je kunt afsluiten?",
      "Afsluiten doe je altijd aan het touw.",
      "Breng de G1 rustig terug onder de haak. Laat dan de stick los.",
      "Dan zegt de begeleider «Aanhaken» en gaat de haak vast."],
    uitzetten: ["Wat moet er gebeuren voordat je mag dempen?",
      "Bij dempen worden de motoren slap. Wat houdt de G1 dan vast?",
      "Eerst het touw op spanning. De touwbediener zegt «Vast».",
      "Dan kort dempen. Pas daarna de accu uit."],
    opruimen: ["De accu is uit. Hoe laat je de G1 achter?",
      "Let op je vingers.",
      "Zet armen en voeten in de beginhouding.",
      "De accu eruit halen doet de docent. Laden doe je buiten de robot."],
    geenTweede: ["Kijk rond de gantry. Wie heb je nodig?",
      "Voor het touw is een tweede medewerker nodig.",
      "Zie je de touwbediener ergens?",
      "Zonder tweede medewerker beweegt de G1 vandaag niet. Wie roep je?"],
    geenTik: ["Je hebt gewacht. Wat hoorde je?",
      "Na het opstarten hoor je normaal de enkels tikken.",
      "Je hoort niets, ook niet na nog ongeveer 30 seconden.",
      "Geen tikken: de opstart is mislukt. Niet doorgaan. Wie roep je?"],
    liggend: ["Wat stelt je medestudent voor?",
      "Hoe start je de G1 bij ons?",
      "Bij ons hangt de G1 bij het opstarten in de gantry.",
      "Bij ons start je de G1 nooit liggend. Wat zeg je tegen je medestudent?"],
    tillen: ["Wat wil je medestudent met de G1 doen?",
      "De G1 staat nog aan en houdt zelf zijn balans.",
      "Mag je tillen terwijl hij balanceert?",
      "Niet tillen terwijl hij balanceert. Eerst dempen. Wat zeg je tegen je medestudent?"]
  };

  var RONDES = [
    { id: "r1", niveau: 1, naam: "Eerste keer hangen", fase: "A", stappen: A_KORT, doel: "Start de G1 hangend tot de klaarstand." },
    { id: "r2", niveau: 1, naam: "Na de klaarstand", fase: "B", stappen: B_KORT, doel: "Sluit de hangende G1 veilig af." },
    { id: "r3", niveau: 2, naam: "Op de vloer", fase: "A", stappen: A_VOL, doel: "Start de G1 en zet hem veilig op de vloer." },
    { id: "r4", niveau: 2, naam: "Einde van de les", fase: "B", stappen: B_VOL, doel: "Sluit de lopende G1 veilig af." },
    { id: "r5", niveau: 2, naam: "Maandagochtend", fase: "A", stappen: A_KORT, probleem: "geenTweede", doel: "Start de G1 hangend tot de klaarstand." },
    { id: "r6", niveau: 2, naam: "Nieuwe groep", fase: "A", stappen: A_KORT, probleem: "liggend", doel: "Start de G1 hangend tot de klaarstand." },
    { id: "r7", niveau: 3, naam: "Opruimen", fase: "B", stappen: B_VOL, probleem: "tillen", doel: "Sluit de lopende G1 veilig af." },
    { id: "r8", niveau: 3, naam: "Vrijdagmiddag", fase: "A", stappen: A_KORT, probleem: "geenTik", doel: "Start de G1 hangend tot de klaarstand." }
  ];
  var STOP_GOED = {
    geenTweede: "Zonder tweede medewerker beweegt de G1 vandaag niet. Roep de docent.",
    geenTik: "Geen tikken, ook niet na nog ongeveer 30 seconden: de opstart is mislukt. Niet doorgaan. Roep de docent."
  };
  var BADGE = { A: "Veilig gestart", B: "Veilig afgesloten", stop: "Veilig gestopt" };
  var SLAAGTEKST = "Klaar voor de echte G1? Vraag je docent. Daarna oefen je in VR en dan met de echte G1.";

  /* ---------- toestand ---------- */
  var S = { scherm: "intro", gehaald: {}, ronde: null, R: null, gekozenObj: null, coach: null, nieuwNiveau: 0, bevestigReset: false };
  var app = document.getElementById("app");
  var timers = [];
  function later(fn, n) { var t = setTimeout(fn, ms(n)); timers.push(t); }
  function stopTimers() { timers.forEach(clearTimeout); timers = []; }

  function rondeById(id) { for (var i = 0; i < RONDES.length; i++) if (RONDES[i].id === id) return RONDES[i]; return null; }
  function aantalGehaald(niveau) { return RONDES.filter(function (r) { return r.niveau === niveau && S.gehaald[r.id]; }).length; }
  function niveauOpen(n) {
    if (n <= 1) return true;
    if (n === 2) return !!(S.gehaald.r1 && S.gehaald.r2);
    if (n === 3) return niveauOpen(2) && aantalGehaald(2) >= 2;
    return false;
  }
  function badgeAantal() { return Object.keys(S.gehaald).length; }

  /* Voortgang: alleen localStorage, één sleutel, geen persoonsgegevens. */
  var OPSLAG_SLEUTEL = "rw-oefengames:g1-opstarten:v1";
  var OPSLAG_SCHEMA = 1;
  var opslagOk = true;
  var geheugen = null; // fallback als opslag geblokkeerd is
  function openLijst() { var o = [1]; if (niveauOpen(2)) o.push(2); if (niveauOpen(3)) o.push(3); return o; }
  function geldigGehaald(g) {
    var uit = {}, namen = { "Veilig gestart": 1, "Veilig afgesloten": 1, "Veilig gestopt": 1 };
    if (!g || typeof g !== "object") return uit;
    Object.keys(g).forEach(function (id) { if (rondeById(id) && namen[g[id]]) uit[id] = g[id]; });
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
    var data = { schema: OPSLAG_SCHEMA, gehaald: S.gehaald, open: openLijst() };
    try { window.localStorage.setItem(OPSLAG_SLEUTEL, JSON.stringify(data)); opslagOk = true; return true; }
    catch (fout) { opslagOk = false; geheugen = data; return false; }
  }
  function wisOpslag() {
    S.gehaald = {}; S.nieuwNiveau = 0; geheugen = null;
    try { window.localStorage.removeItem(OPSLAG_SLEUTEL); opslagOk = true; return true; }
    catch (fout) { opslagOk = false; return false; }
  }
  leesOpslag();

  /* ---------- hulpjes ---------- */
  function el(tag, cls, tekst) { var n = document.createElement(tag); if (cls) n.className = cls; if (tekst != null && tekst !== "") n.textContent = tekst; return n; }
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
  function icoon(soort) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "icoon");
    s.innerHTML = {
      slot: '<rect x="5" y="11" width="14" height="10" rx="2" fill="#8A96A3"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#8A96A3" stroke-width="2.2" fill="none"/>',
      start: '<circle cx="12" cy="12" r="10" fill="#1F2A3A"/><path d="M12 6v6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M8 8.5a5.5 5.5 0 1 0 8 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
      stop: '<circle cx="12" cy="12" r="10" fill="#36404D"/><path d="M8 12.5h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M9 8.5l-1.5-1.5M15 8.5l1.5-1.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
      kijk: '<circle cx="12" cy="12" r="10" fill="#EAEDF1"/><circle cx="11" cy="11" r="4.5" stroke="#1F2A3A" stroke-width="2.2" fill="none"/><path d="M14.5 14.5l3.5 3.5" stroke="#1F2A3A" stroke-width="2.4" stroke-linecap="round"/>',
      hand: '<circle cx="12" cy="12" r="10" fill="#EAEDF1"/><path d="M8 13V8.5a1.2 1.2 0 0 1 2.4 0V12M10.4 11V7a1.2 1.2 0 0 1 2.4 0v4M12.8 11V7.6a1.2 1.2 0 0 1 2.4 0V13c0 3-1.8 5-4.4 5-2 0-3.2-1-4-2.6l-1.3-2.6a1.1 1.1 0 0 1 1.9-1.1L8 13" stroke="#1F2A3A" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      badge: '<circle cx="12" cy="10" r="7.5" fill="#E4002B"/><path d="M8 16l-2 6 4-2 2 3 1-5M16 16l2 6-4-2-2 3-1-5" fill="#B00021"/><path d="M8.6 10l2.4 2.4 4.4-4.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    }[soort];
    return s;
  }

  /* ---------- schermopbouw ---------- */
  function render() {
    if (S._escReset) { document.removeEventListener("keydown", S._escReset); S._escReset = null; }
    stopTimers();
    if (window.GANTRY) GANTRY.stopAlles();
    app.innerHTML = "";
    var header = el("header");
    header.appendChild(logoSvg());
    var merk = el("div", "merk");
    merk.appendChild(el("strong", "", "Robotica Westpoort"));
    merk.appendChild(el("span", "", "Begrijpen. Bedienen. Verbeteren."));
    header.appendChild(merk);
    var bt = el("div", "badgeteller"); bt.id = "badgeteller";
    bt.appendChild(badgeSvg()); bt.appendChild(el("span", "", "Badges: " + badgeAantal()));
    header.appendChild(bt);
    header.appendChild(el("div", "versie", VERSIE + (CFG.docent ? " docent" : "")));
    app.appendChild(header);
    app.appendChild(el("div", "regel"));
    var hoofd = el("div"); hoofd.id = "hoofd"; app.appendChild(hoofd);
    if (S.scherm === "intro") renderIntro(hoofd);
    else if (S.scherm === "rondes") renderRondes(hoofd);
    else if (S.scherm === "spel") renderSpel(hoofd);
  }
  function updateTeller() { var t = document.querySelector("#badgeteller span"); if (t) t.textContent = "Badges: " + badgeAantal(); }

  function renderIntro(hoofd) {
    var held = el("div", "held"); held.id = "held";
    hoofd.appendChild(held);
    GANTRY.bouw(held, "breed");
    GANTRY.zet({ frame: "klaar", hangt: true, haak: "vast", spanning: true, touwbed: "in", accu: "robot", remote: true });
    var tekst = el("div", "introtekst");
    tekst.appendChild(el("h1", "", "G1 veilig opstarten en afsluiten in de gantry"));
    tekst.appendChild(el("p", "lead", "Jij bent de student-bediener. Je hebt nog geen Behendigheidscertificaat G1. Een touwbediener en een begeleider helpen je. Doe het zelf, in de goede volgorde en met de goede persoon."));
    hoofd.appendChild(tekst);
    var stappen = el("div", "introstappen");
    [["kijk", "Kijk rond", "Tik op dingen in de hal."], ["hand", "Doe het zelf", "Te vroeg? Je ziet wat er gebeurt en krijgt een vraag."], ["badge", "Haal badges", "Nieuwe rondes gaan open."]].forEach(function (x) {
      var k = el("div", "introstap"); k.appendChild(icoon(x[0]));
      var t = el("div"); t.appendChild(el("strong", "", x[1])); t.appendChild(el("span", "", x[2])); k.appendChild(t);
      stappen.appendChild(k);
    });
    hoofd.appendChild(stappen);
    hoofd.appendChild(el("p", "meta", "Je oefent zelf, zonder AI. Je krijgt geen cijfer. Je mag fouten maken. Daarna: VR, en dan de echte G1."));
    hoofd.appendChild(el("p", "meta klein", opslagOk ? "Je voortgang blijft op dit apparaat bewaard. Op een schoolcomputer kun je opnieuw beginnen." : "Je voortgang wordt op dit apparaat niet bewaard."));
    var balk = el("div", "balk");
    var b = knop("actie groot", "btn-start", "Naar de gantry");
    b.addEventListener("click", function () { S.scherm = "rondes"; render(); focusEerste(); });
    balk.appendChild(b);
    app.appendChild(balk);
  }

  function renderRondes(hoofd) {
    hoofd.appendChild(el("h1", "", "Kies een ronde"));
    if (S.bevestigReset) {
      var dlg = el("div", "bevestig");
      dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true");
      dlg.setAttribute("aria-labelledby", "bevestig-titel"); dlg.setAttribute("aria-describedby", "bevestig-tekst");
      dlg.id = "dlg-reset";
      dlg.appendChild(el("p", "bevestig-titel", "Opnieuw beginnen?")).id = "bevestig-titel";
      dlg.appendChild(el("p", "", "Je badges en open rondes op dit apparaat worden gewist. Dat kun je niet terugdraaien.")).id = "bevestig-tekst";
      var act = el("div", "bevestig-acties");
      var ja = knop("actie", "btn-reset-ja", "Ja, opnieuw beginnen");
      var nee = knop("sec", "btn-reset-nee", "Annuleren");
      ja.addEventListener("click", function () { wisOpslag(); S.bevestigReset = false; render(); focusEerste(); });
      nee.addEventListener("click", function () { S.bevestigReset = false; render(); var b = document.getElementById("btn-reset"); if (b) b.focus(); else focusEerste(); });
      act.appendChild(ja); act.appendChild(nee);
      dlg.appendChild(act);
      hoofd.appendChild(dlg);
      S._escReset = function (ev) {
        if (!S.bevestigReset) return;
        if (ev.key === "Escape") { ev.preventDefault(); nee.click(); return; }
        if (ev.key !== "Tab") return;
        if (ev.shiftKey && document.activeElement === ja) { ev.preventDefault(); nee.focus(); }
        else if (!ev.shiftKey && document.activeElement === nee) { ev.preventDefault(); ja.focus(); }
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
        else sub = r.fase === "A" ? "Doel: de G1 starten" : "Doel: de G1 afsluiten";
        t.appendChild(el("span", "", sub));
        k.appendChild(t);
        if (!open) k.setAttribute("aria-disabled", "true");
        k.addEventListener("click", function () { if (open) startRonde(r.id); });
        grid.appendChild(k);
      });
      hoofd.appendChild(grid);
    }
    var balk = el("div", "balk");
    var t2 = knop("sec", "btn-uitleg", "Uitleg");
    t2.addEventListener("click", function () { S.bevestigReset = false; S.scherm = "intro"; render(); focusEerste(); });
    balk.appendChild(t2);
    if (!S.bevestigReset) {
      var rb = knop("sec", "btn-reset", "Opnieuw beginnen");
      rb.addEventListener("click", function () { S.bevestigReset = true; render(); });
      balk.appendChild(rb);
    }
    var cr = el("a", "creditslink", "Credits"); cr.href = "credits.html";
    balk.appendChild(cr);
    app.appendChild(balk);
    S.nieuwNiveau = 0;
  }

  /* ---------- ronde starten ---------- */
  function nieuweWereld(r) {
    var w = { checked: false, touwbed: r.probleem === "geenTweede" ? "weg" : "in", haak: "los", spanning: false, vastGezegd: false, hangt: false, frame: "t33", dx: 0,
      accu: "kar", accuAan: false, remote: false, gewacht: false, gedempt: false, klaarstand: false, stapt: false, helper: false, geenTik: false };
    if (r.fase === "B" && r.stappen === B_KORT) {
      w.haak = "vast"; w.spanning = true; w.hangt = true; w.frame = "klaar"; w.accu = "robot"; w.accuAan = true; w.remote = true; w.klaarstand = true;
    }
    if (r.fase === "B" && r.stappen === B_VOL) {
      w.touwbed = "uit"; w.frame = "klaar"; w.dx = GANTRY.kiesLayout() === "smal" ? 40 : 34; w.accu = "robot"; w.accuAan = true; w.remote = true; w.klaarstand = true; w.stapt = true;
    }
    return w;
  }
  function startRonde(id) {
    var r = rondeById(id);
    S.ronde = r;
    S.R = { stappen: r.stappen.slice(), i: 0, gedaan: {}, w: nieuweWereld(r), ladder: { key: null, level: -1 }, bezig: false, klaar: false, uitkomst: null,
      vraag: false, beantwoord: false, touwGeprobeerd: false };
    S.gekozenObj = null;
    S.scherm = "spel";
    S.coach = { soort: "", regels: [{ label: "Doel", tekst: r.doel + " Kies iets in de hal." }] };
    render();
    focusEerste();
  }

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
    doel.appendChild(document.createTextNode(r.doel));
    hoofd.appendChild(doel);
    var sc = el("div", "scene"); sc.id = "scene";
    hoofd.appendChild(sc);
    var tekening = el("div", "tekening"); tekening.id = "tekening"; sc.appendChild(tekening);
    var st = el("div", "hud"); st.id = "status"; sc.appendChild(st);
    var sr = el("p", "sr"); sr.id = "scenetekst"; hoofd.appendChild(sr);
    S.layout = GANTRY.kiesLayout();
    GANTRY.bouw(tekening, S.layout);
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

  function sceneStaat() {
    var w = S.R.w;
    return { frame: w.stapt ? "stapR" : w.frame, dx: w.dx, hangt: w.hangt, haak: w.haak, spanning: w.spanning, touwbed: w.touwbed, accu: w.accu, remote: w.remote, helper: w.helper };
  }
  function syncScene() {
    if (!S.R) return;
    GANTRY.zet(sceneStaat());
    GANTRY.stappen(S.R.w.stapt, sceneStaat());
    tekenWereld();
  }
  window.addEventListener("resize", function () {
    if (S.scherm !== "spel" || !S.R) return;
    var l = GANTRY.kiesLayout();
    if (l === S.layout) return;
    var sc = document.getElementById("scene"), t = document.getElementById("tekening");
    if (!sc || !t) return;
    sc.classList.remove("layout-" + S.layout); S.layout = l; sc.classList.add("layout-" + l);
    GANTRY.stopAlles(); GANTRY.bouw(t, l); syncScene();
  });

  function zichtbaarObj(id) {
    if (id === "helper") return !!(S.R && S.R.w.helper);
    return true;
  }
  function actiesVan(objId) {
    var f = S.ronde.fase, p = S.ronde.probleem;
    return OBJECTEN[objId].acties.filter(function (a) { return a.fase.indexOf(f) >= 0 && (!a.probleem || a.probleem === p); })
      .slice().sort(function (a, b) { return a.label.localeCompare(b.label, "nl"); });
  }
  function actieLabel(a) {
    var code = a.code && a.code[S.ronde.fase];
    return a.label + (code ? knopNaam(code) : "");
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
        (S.ronde.fase === "A" ? "Je hebt de G1 zelf veilig gestart, met de goede persoon bij elke stap." : "Je hebt de G1 zelf veilig afgesloten, met de goede persoon bij elke stap.")));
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
        var b = knop("", "act-" + a.id, actieLabel(a));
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
    if (id === "touw" && S.R.w.touwbed === "weg") S.R.touwGeprobeerd = true;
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
      var v = S.R.stappen[S.R.i], a = null;
      for (var k in OBJECTEN) OBJECTEN[k].acties.forEach(function (x) { if (x.id === v) a = { obj: OBJECTEN[k].naam, x: x }; });
      var d = el("p", "docentregel");
      d.appendChild(el("span", "label", "Docent"));
      d.appendChild(document.createTextNode(actiefProbleem() && STOP_GOED[actiefProbleem()] ? "Goed besluit: Stoppen en docent roepen." :
        (a ? "Volgende stap: " + a.obj + " → " + actieLabel(a.x) : "")));
      c.appendChild(d);
    }
  }
  function zegt(soort, regels) { S.coach = { soort: soort, regels: regels }; tekenCoach(); }

  function touwTekst(w) {
    if (w.haak === "los") return "haak los";
    if (!w.spanning) return "aan de haak";
    return w.vastGezegd ? "op spanning, «Vast»" : "op spanning";
  }
  function accuTekst(w) {
    if (w.accu === "kar") return "op de kar";
    if (w.accu === "lader") return "op de laadplek";
    return w.accuAan ? "erin, aan" : "erin, uit";
  }
  function tekenWereld() {
    var R = S.R; if (!R) return; var w = R.w;
    GANTRY.gekozen(S.gekozenObj);
    var st = document.getElementById("status");
    if (!st) return;
    st.textContent = "";
    [["touw", "Touw", touwTekst(w)], ["accu", "Accu", accuTekst(w)], ["remote", "Afstandsbediening", w.remote ? "aan, verbonden" : "uit"]].forEach(function (d) {
      var pil = el("span", "pil pil-" + d[0]);
      if (d[0] === "remote") { var i = el("i", "stip" + (w.remote ? " aan" : "")); pil.appendChild(i); }
      pil.appendChild(el("b", "", d[1] + ": ")); pil.appendChild(document.createTextNode(d[2]));
      st.appendChild(pil);
    });
    var g1 = w.stapt ? "stapt op de plaats" : (w.hangt ? "hangt vrij aan het touw" : (w.haak === "vast" ? "staat op de vloer, aan het touw" : "staat op de vloer"));
    var houding = w.stapt ? "" : (w.frame === "klaar" ? ", in de klaarstand" : (w.frame === "slap" ? ", armen en benen hangen slap" : ", armen en benen hangen nog niet rustig"));
    var t = "In de hal: de G1 " + g1 + houding + (w.gedempt ? ", gedempt" : "") + ". Rond de gantry ligt de zone.";
    t += w.touwbed === "weg" ? " Er is geen touwbediener." : (w.touwbed === "in" ? " De touwbediener staat bij het touw." : " De touwbediener staat buiten de zone.");
    if (w.helper) t += " Een medestudent staat bij de zone en vraagt iets.";
    t += " De begeleider staat naast je. Op de kar liggen de afstandsbediening en de accu, onderin is de laadplek.";
    document.getElementById("scenetekst").textContent = t;
  }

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
  function huidigeGroep() { var s = S.R.stappen[S.R.i]; return s ? groep(s) : null; }
  function geefTip() {
    var R = S.R; if (!R || R.klaar) return;
    var key = actiefProbleem() || R.ladder.key || huidigeGroep();
    if (!key) return;
    var regel;
    if (R.ladder.key !== key) { R.ladder.key = key; R.ladder.level = 0; regel = ladderRegel(key, 0); }
    else regel = stapHoger(key);
    zegt("vraag", [regel]);
  }
  function gevolg(tekst, key, opts) {
    opts = opts || {};
    GANTRY.handOp();
    GANTRY.bubbel(opts.wie || "beg", opts.bubbel || "Wacht!", 1800);
    if (opts.wiebel) GANTRY.wiebel();
    zegt("fout", [{ label: "Wat gebeurt er", tekst: tekst }, stapHoger(key || huidigeGroep() || "ophangen")]);
  }

  /* Is er een probleem dat de student nu kan zien en waarbij doorgaan onveilig is? */
  function actiefProbleem() {
    var R = S.R; if (!R) return null;
    var p = S.ronde.probleem, w = R.w;
    if (p === "geenTweede" && (R.gedaan.vooraf || R.touwGeprobeerd)) return "geenTweede";
    if (p === "geenTik" && w.geenTik) return "geenTik";
    if ((p === "liggend" || p === "tillen") && R.vraag && !R.beantwoord) return p;
    return null;
  }

  /* ---------- acties ---------- */
  function doeActie(id) {
    var R = S.R; if (!R || R.klaar || R.bezig) return;
    var w = R.w, verwacht = R.stappen[R.i], fase = S.ronde.fase;
    var p = actiefProbleem();
    // rolfouten en afleiders (feedbackzinnen uit OG-02 v1.3)
    if (id === "touwZelf") return gevolg("Het touw doet de tweede medewerker. Dat is nooit een student.", p || huidigeGroep());
    if (id === "accuZelfIn" || id === "accuZelfUit") return gevolg("De accu " + (id === "accuZelfIn" ? "erin doen" : "eruit halen") + " doet de docent, of een student met het Behendigheidscertificaat G1. Dat heb jij nog niet.", p || huidigeGroep());
    if (id === "noodstop") return gevolg("De noodstop doet alleen de begeleider. Jij doet alleen de korte demping bij opstarten en afsluiten.", p || huidigeGroep(), { bubbel: "Dat doe ik!" });
    if (id === "blijven") return gevolg("Die gebruik je niet. Alleen wat op de robotkaart staat.", p || huidigeGroep());
    if (id === "liggend" || id === "liggendJa") {
      if (id === "liggendJa") { R.beantwoord = false; }
      return gevolg("Bij ons start je de G1 nooit liggend. Je start altijd hangend in de gantry.", p === "liggend" ? "liggend" : (p || huidigeGroep()), { bubbel: "Nee, wacht!" });
    }
    if (id === "voetenTillen" || id === "tilJa") {
      if (!w.gedempt && !w.hangt && w.accuAan) return gevolg("Niet tillen terwijl hij balanceert. Eerst dempen.", p === "tillen" ? "tillen" : (p || huidigeGroep()), { bubbel: "Nee, wacht!", wiebel: true });
      return zegt("vraag", [{ label: "Info", tekst: "Dat hoeft niet. Maak eerst de afsluiting af." }]);
    }
    if (id === "liggendNee" || id === "tilNee") {
      R.beantwoord = true; w.helper = false;
      if (R.ladder.key === S.ronde.probleem) R.ladder = { key: null, level: -1 };
      S.gekozenObj = null; syncScene(); tekenPaneel("obj-" + (id === "tilNee" ? "touw" : "touw"));
      GANTRY.bubbel("helper", "Oké!", 1200);
      return zegt("ok", [{ label: "Goed", tekst: id === "liggendNee" ? "Bij ons start je de G1 nooit liggend. Je start altijd hangend in de gantry." : "Niet tillen terwijl hij balanceert. Eerst dempen. Je medestudent wacht." }]);
    }
    // geen touwbediener: het touw kan niet
    if (w.touwbed === "weg" && OBJECTEN.touw.acties.some(function (a) { return a.id === id; })) {
      R.touwGeprobeerd = true;
      return gevolg("Er is geen touwbediener. Zonder tweede medewerker beweegt de G1 vandaag niet.", "geenTweede", { bubbel: "Nog niet!" });
    }
    var idx = R.stappen.indexOf(id);
    if (idx < 0) {
      // actie hoort niet bij deze route (bv. zakken in de korte route)
      if (id === "zakken" || id === "stappen" || id === "haakLos" || id === "vrij") return zegt("vraag", [{ label: "Info", tekst: "In deze ronde blijft de G1 hangen. Het doel is de klaarstand." }]);
      return zegt("vraag", [{ label: "Info", tekst: "Dat hoort niet bij deze ronde." }]);
    }
    // wachten tussen dempen en klaarstand (nieuwe fout v1.3)
    if (id === "wacht" && R.gedaan.dempen && fase === "A" && !R.gedaan.klaar) {
      return gevolg("Na de korte demping doe je direct de klaarstand" + knopNaam("A9") + ". De wacht van 1 minuut was al vóór het dempen.", "opstartwacht");
    }
    if (id === "wacht" && w.geenTik) {
      return zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Je wacht nog langer. Je hoort nog steeds geen tikken." }, stapHoger("geenTik")]);
    }
    if (R.gedaan[id]) return zegt("vraag", [{ label: "Info", tekst: "Dat heb je al gedaan." }]);
    if (p) {
      var t = p === "geenTweede" ? "De begeleider steekt een hand op: «Zonder tweede medewerker beweegt de G1 vandaag niet.»" :
        p === "geenTik" ? "De begeleider steekt een hand op: «Hoorde je de enkels tikken?»" : "Je medestudent wacht nog op antwoord.";
      return gevolg(t, p, { bubbel: p === "liggend" || p === "tillen" ? "Nou?" : "Wacht!", wie: p === "liggend" || p === "tillen" ? "helper" : "beg" });
    }
    if (id !== verwacht) return teVroeg(id, verwacht);
    // juiste stap
    R.gedaan[id] = true; R.i++;
    if (R.ladder.key === groep(id) && groep(R.stappen[R.i]) !== groep(id)) R.ladder = { key: null, level: -1 };
    voerUit(id);
  }

  function teVroeg(id, verwacht) {
    var R = S.R, w = R.w, key = groep(verwacht), wieb = false, fase = S.ronde.fase;
    var t = "De begeleider steekt een hand op: dit is nog te vroeg.";
    if (fase === "A") {
      if (!R.gedaan.vooraf && id !== "vooraf") t = "Eerst kijken, dan starten. Wat check je vooraf?";
      else if (id === "omhoog" && w.haak === "los") t = "Het touw zit nog niet aan de G1.";
      else if ((id === "accuErin" || id === "hangen") && !w.hangt) t = "De G1 hangt nog niet vrij. Bij ons start je altijd hangend in de gantry.";
      else if (id === "accuAan" && w.accu !== "robot") t = "De accu zit nog niet in de G1.";
      else if (id === "remoteAan" && !w.accuAan) t = "Eerst de accu aan, dan de afstandsbediening. Zo doen we het bij ons.";
      else if (id === "dempen" && !R.gedaan.wacht) { t = "Eerst ongeveer 1 minuut wachten, tot de enkels tikken. Daarna pas dempen. Tussen dempen en klaarstand wacht je niet."; wieb = true; }
      else if (id === "klaar" && !R.gedaan.dempen) { t = "De G1 is nog niet klaar voor de klaarstand. Wat komt er eerst?"; wieb = true; }
      else if (id === "zakken" && !R.gedaan.klaar) t = "Eerst de klaarstand. Dan pas laat de touwbediener het touw zakken.";
      else if (id === "stappen" && w.hangt) { t = "De voeten staan nog niet op de grond. Eerst zakken."; wieb = true; }
      else if (id === "haakLos") t = "De haak gaat pas los als de G1 stabiel staat én de begeleider «Vrij» zegt.";
      else if (id === "vrij" && !R.gedaan.stappen) t = "De begeleider zegt: «Nog niet. De G1 staat nog niet stabiel in de bewegingsmodus.»";
      else if (id === "wacht" && !w.remote) t = "Zet eerst alles aan. Dan pas wacht je.";
    } else {
      if (id === "dempen" && !w.spanning) { t = "Eerst het touw op spanning. Anders zakt de G1 in elkaar of valt hij."; wieb = true; }
      else if (id === "dempen" && !R.gedaan.spanning) t = "Heeft de touwbediener al «Vast» gezegd?";
      else if (id === "accuUit" && !w.gedempt) { t = "Alleen uitzetten als hij hangt en gedempt is. Anders valt hij hard."; wieb = true; }
      else if (id === "accuEruit" && w.accuAan) t = "De accu staat nog aan.";
      else if (id === "beginhouding" && w.accuAan) t = "De G1 staat nog aan. Dit is nog te vroeg.";
      else if (id === "haakVast" && !R.gedaan.aanhakenVraag) t = "Eerst zegt de begeleider «Aanhaken». Dan gaat de haak vast.";
      else if ((id === "haakVast" || id === "aanhakenVraag") && w.stapt) { t = "De G1 loopt nog. Eerst terug onder de haak en stilstaan."; wieb = true; }
      else if (id === "spanning" && w.haak === "los") t = "De haak zit nog niet vast.";
      else if (id === "stickLos" && !R.gedaan.terug) t = "Eerst rustig terug onder de haak. Dan stilstaan.";
    }
    gevolg(t, key, { wiebel: wieb, bubbel: id === "vrij" ? "Nog niet!" : "Wacht!" });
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
    var p = actiefProbleem() || (S.ronde.probleem === "geenTweede" ? "geenTweede" : null);
    if (p && STOP_GOED[p]) {
      GANTRY.bubbel("beg", "Goed gezien!", 0);
      zegt("ok", [{ label: "Goed gezien", tekst: STOP_GOED[p] }, { label: "Begeleider", tekst: "Ik haal de docent." }]);
      return klaarMet(BADGE.stop);
    }
    if (STOP_GOED[S.ronde.probleem]) return zegt("vraag", [{ label: "Vraag", tekst: "Wat heb je gezien of gehoord dat niet klopt? Kijk en luister eerst goed." }]);
    zegt("vraag", [{ label: "Vraag", tekst: "Is er iets mis? Kijk nog eens goed rond. Klopt alles? Dan ga je verder." }]);
  }

  function bezig(aan) { S.R.bezig = aan; tekenPaneel(); }

  function voerUit(id) {
    var R = S.R, w = R.w, r = S.ronde;
    var ok = function (t) { zegt("ok", [{ label: "Gedaan", tekst: t }]); };
    var van;
    switch (id) {
      case "vooraf":
        w.checked = true; GANTRY.puls();
        ok("Wielen op de rem. Zone vrij: frame plus 2 m. Accu en afstandsbediening vol, minstens 20 %. Tweede medewerker: " + (w.touwbed === "weg" ? "niet aanwezig." : "aanwezig."));
        if (r.probleem === "liggend") {
          R.vraag = true; bezig(true);
          later(function () {
            w.helper = true; syncScene(); GANTRY.bubbel("helper", "Liggend gaat sneller!", 2200);
            zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Een medestudent zegt: «Zullen we hem liggend opstarten? Dat gaat sneller.»" }]);
            bezig(false);
          }, 700);
        }
        break;
      case "touwVast": w.haak = "vast"; w.spanning = false; GANTRY.bubbel("touw", "Vaste knoop!", 1500); syncScene(); ok("Het touw zit door de twee ogen op de schouders, met een vaste knoop, aan de haak."); break;
      case "omhoog":
        van = sceneStaat(); w.hangt = true; w.spanning = true; bezig(true);
        GANTRY.beweeg(van, sceneStaat(), 1200, function () { syncScene(); bezig(false); });
        ok("De touwbediener trekt de G1 omhoog. Hij hangt helemaal vrij: de voeten raken de grond niet."); break;
      case "accuErin": w.accu = "robot"; syncScene(); GANTRY.geluid("klik!", "kop", 1500); ok("Klik! De docent zet de accu erin. De klem zit vast."); break;
      case "hangen":
        van = sceneStaat(); w.frame = "slap"; GANTRY.beweeg(van, sceneStaat(), 500, syncScene);
        ok("Armen en benen hangen rustig. Niets zit in de knoop."); break;
      case "accuAan": w.accuAan = true; syncScene(); ok("De accu staat aan."); break;
      case "remoteAan": w.remote = true; syncScene(); GANTRY.geluid("piep", "remote", 1500); ok("De afstandsbediening is aan. Je hoort een piep. Het lampje laat zien: verbonden."); break;
      case "wacht":
        zegt("", [{ label: "Even wachten", tekst: "Ongeveer 1 minuut. Je luistert naar de enkels." }]);
        bezig(true);
        later(function () {
          if (r.probleem === "geenTik") {
            w.geenTik = true; R.gedaan.wacht = true; R.i--; // stap telt niet: de opstart is mislukt
            GANTRY.geluid("…", "enkel", 1600);
            zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Je wacht ongeveer 1 minuut, en daarna nog ongeveer 30 seconden. Je hoort geen tikken." }]);
          } else {
            w.gewacht = true; GANTRY.geluid("tik tik", "enkel", 1800);
            ok("Na ongeveer 1 minuut hoor je de enkels tikken. Je wacht nog ongeveer 30 seconden. De G1 is opgestart.");
          }
          tekenWereld(); bezig(false);
        }, 1600);
        break;
      case "dempen":
        if (r.fase === "A") { w.gedempt = true; ok("Kort gedempt. Doe nu direct de volgende stap."); }
        else {
          van = sceneStaat(); w.gedempt = true; w.frame = "slap"; GANTRY.beweeg(van, sceneStaat(), 500, syncScene);
          ok("Kort gedempt. De motoren zijn slap. Het touw houdt de G1 vast.");
        }
        break;
      case "klaar":
        ok("De G1 gaat in de klaarstand. Hij hangt nog.");
        van = sceneStaat(); w.frame = "klaar"; w.gedempt = false; w.klaarstand = true; bezig(true);
        GANTRY.beweeg(van, sceneStaat(), 900, function () {
          syncScene(); bezig(false);
          if (r.stappen === A_KORT) {
            zegt("ok", [{ label: "Gelukt", tekst: "De G1 hangt in de klaarstand. Je hebt alles zelf gedaan, in de goede volgorde en met de goede persoon." }]);
            GANTRY.bubbel("beg", "Goed gedaan!", 0); GANTRY.duim();
            klaarMet(BADGE.A);
          }
        });
        break;
      case "zakken":
        van = sceneStaat(); w.hangt = false; bezig(true);
        GANTRY.beweeg(van, sceneStaat(), 1400, function () { syncScene(); bezig(false); });
        GANTRY.bubbel("touw", "Zakken.", 1400);
        ok("Je geeft het teken. De touwbediener laat het touw langzaam zakken. De voeten staan op de grond."); break;
      case "stappen": w.stapt = true; syncScene(); ok("Bewegingsmodus: de G1 stapt op de plaats. Hij staat stabiel."); break;
      case "vrij": GANTRY.bubbel("beg", "Vrij!", 2000); GANTRY.duim(); ok("De G1 staat stabiel. De begeleider zegt: «Vrij»."); break;
      case "haakLos":
        w.haak = "los"; w.spanning = false; w.touwbed = "uit"; syncScene();
        zegt("ok", [{ label: "Gelukt", tekst: "De haak is los en de touwbediener staat buiten de zone. Je hebt alles zelf gedaan, in de goede volgorde en met de goede persoon." }]);
        GANTRY.bubbel("beg", "Goed gedaan!", 0); GANTRY.duim();
        return klaarMet(BADGE.A);
      case "terug":
        van = sceneStaat(); van.stap = true; w.dx = 0; bezig(true);
        GANTRY.stappen(false);
        GANTRY.beweeg(van, sceneStaat(), 1400, function () { syncScene(); bezig(false); });
        ok("De G1 loopt rustig terug, tot onder de haak."); break;
      case "stickLos":
        w.stapt = false; w.frame = "klaar"; syncScene(); ok("Je laat de stick los. De G1 staat stil, maar houdt zelf zijn balans.");
        if (r.probleem === "tillen") {
          R.vraag = true; bezig(true);
          later(function () {
            w.helper = true; syncScene(); GANTRY.bubbel("helper", "Zal ik tillen?", 2200);
            zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Een medestudent zegt: «Zal ik zijn voeten optillen? Dan hangt hij sneller.»" }]);
            bezig(false);
          }, 700);
        }
        break;
      case "aanhakenVraag": w.touwbed = "in"; syncScene(); GANTRY.bubbel("beg", "Aanhaken!", 1800); ok("De begeleider zegt: «Aanhaken». De touwbediener komt bij het touw."); break;
      case "haakVast": w.haak = "vast"; w.spanning = false; syncScene(); ok("De haak zit vast aan het touw door de twee ogen."); break;
      case "spanning": w.spanning = true; w.vastGezegd = true; syncScene(); GANTRY.bubbel("touw", "Vast!", 1800); ok("Het touw staat op spanning. De touwbediener zegt: «Vast»."); break;
      case "accuUit": w.accuAan = false; syncScene(); ok("De accu is uit. De G1 hangt gedempt in het touw."); break;
      case "beginhouding": van = sceneStaat(); w.frame = "slap"; GANTRY.beweeg(van, sceneStaat(), 400, syncScene); ok("Armen en voeten staan in de beginhouding. Je lette op je vingers."); break;
      case "accuEruit":
        w.accu = "lader"; syncScene();
        zegt("ok", [{ label: "Gelukt", tekst: "De docent haalt de accu eruit en legt hem op de laadplek. Laden doe je buiten de robot. Je hebt alles zelf gedaan, in de goede volgorde en met de goede persoon." }]);
        GANTRY.bubbel("beg", "Dank je!", 0); GANTRY.duim();
        return klaarMet(BADGE.B);
    }
    tekenWereld();
    if (!R.bezig && !R.klaar) tekenPaneel("act-" + id);
  }

  function focusEerste() {
    var f = document.querySelector("#app button:not([disabled]):not([aria-disabled='true'])");
    if (f) f.focus();
  }

  /* ---------- test-API (geen netwerk; voortgang via de gewone opslagfuncties) ---------- */
  window.__OEFENGAME__ = {
    snel: function (b) { SNEL = !!b; GANTRY.snel = !!b; },
    start: function (id) { startRonde(id); },
    naarRondes: function () { S.scherm = "rondes"; render(); },
    kies: function (o) { kiesObject(o, true); },
    doe: function (id) {
      for (var k in OBJECTEN) if (OBJECTEN[k].acties.some(function (a) { return a.id === id; })) { S.gekozenObj = k; break; }
      doeActie(id);
    },
    stop: function () { stopBesluit(); },
    tip: function () { geefTip(); },
    acties: function (o) { return actiesVan(o).map(actieLabel); },
    state: function () {
      var R = S.R;
      return { scherm: S.scherm, ronde: S.ronde && S.ronde.id, verwacht: R ? R.stappen[R.i] : null, stappen: R ? R.stappen.slice() : [],
        klaar: R ? R.klaar : false, uitkomst: R ? R.uitkomst : null, bezig: R ? R.bezig : false, ladder: R ? R.ladder : null,
        wereld: R ? JSON.parse(JSON.stringify(R.w)) : null, gehaald: JSON.parse(JSON.stringify(S.gehaald)), opslagOk: opslagOk,
        coach: (document.getElementById("coach") || {}).innerText || "", probleem: S.ronde && S.ronde.probleem || null,
        actief: R ? actiefProbleem() : null, open2: niveauOpen(2), open3: niveauOpen(3), frame: window.GANTRY ? GANTRY.frame() : null };
    }
  };

  render();
})();
