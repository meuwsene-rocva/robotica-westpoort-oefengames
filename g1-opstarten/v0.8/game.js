/* OG-02 v0.8 · alle objecten 3D (pre-rendered WebP) + subtiel geluid met mute-knop (Erik 26-12-2026 03:13) · gebouwd op v0.7 · HAL-GAME IN DE GANTRY · G1 veilig opstarten en afsluiten (concept/prototype voor review Erik)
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
   Knopnamen: alleen via settings.js, vlag KNOPNAMEN (standaard false). Aan: niveau 1-3 als hint, niveau 4 niet meer getoond.
   v0.7 (Onderwijskundige, check v0.6 van 5-12 07:31):
     1. Badge alleen na een ronde zonder fouten (ook «Veilig afgesloten»). Een ronde met fouten levert geen badge op.
        Teller telt alleen echte badges. Nieuwe rondes gaan open na badges, dus ook pas na foutloos.
        Bestaande badges uit eerdere versies blijven staan (we weten niet of die foutloos waren).
     2. Labels mogen niet over panelen of schema's (#accuschema) vallen; tagCheck controleert dat.
     3. Testpagina iframe 960×640 (Canvas-embedspec), online als aparte testpagina (noindex, geen link vanuit de game).
     Optioneel: uitleg dempen/klaarstand/stick als toegankelijke knop bij het eerste gebruik in de feedback.
   v0.6 (Onderwijskundige, review v0.5 van 5-12 06:44):
     1. Toetszin niveau 2 («In de toets van week 5 doe je de hele route.») altijd na deel B zichtbaar (badge-paneel, rondescherm, eindscherm).
     2. Badges («gehaald») en ontgrendelen zijn per MBO-niveau (opslagschema 4); niets lekt tussen niveaus.
     3. Feedback bij fouten: «Gelukt, maar met fouten. Probeer het nog een keer zonder fouten.»; alleen foutloos: «alles in de goede volgorde». «Foutloos: n van 2».
     4. Wachthint één zin (WACHTZIN). 5. Stappen/redenen in beschrijving en doel gelijk (v1.3). 6. Medestudent: geen zin meer zonder figuur.
     7. Eén term: «touwbediener (tweede medewerker)». 8. B1/NT2: afstandsbediening, uitlegknop (dempen, klaarstand, stick, DL-lampje), «Wat kies je nu».
     9. Labels in de scène leggen zichzelf (binnen beeld, niet over elkaar); GANTRY.tagCheck(). 10. Huisstijlrood alleen #E4002B.
   v0.5 (Onderwijskundige 5-12 06:19 + Kennisbank 06:13 + Erik 06:15/06:18):
     - «Eigen niveau» is het MBO-niveau (2, 3 of 4): de student kiest het bij de start, of de docent zet het vast met ?niveau=2 (dan niet te wijzigen).
     - Slaagcriterium per MBO-niveau, elk deel 2× na elkaar foutloos: niveau 2 = A1–A9 + B4–B8; niveau 3 = A1–A12 + B1–B8; niveau 4 = hetzelfde plus reden kiezen verplicht.
     - Een ronde onder het eigen MBO-niveau telt niet mee voor de reeks. Situaties: voor niveau 2 de korte route (r5, r6, r8, r9); voor niveau 3 en 4 ook r7 (hele afsluitroute).
     - Eindscherm niveau 2: extra zin «In de toets van week 5 doe je de hele route.»
     - Voortgang per MBO-niveau (schema 3; schema 1 en 2 worden overgenomen: badges blijven, reeksen per niveau beginnen op 0).
     - Accu: schacht in de zijkant van de romp, linkerzijde van de robot (in beeld rechts). Van opzij inschuiven; knop aan de rand naar de rug; vier ledjes, klem boven en onder.
     - Overig uit v0.4 blijft: knopnamen-vlag, rolkeuze, redenen, handlier, geen oranje led, remote piept (geen vast aantal). Geen cookies, geen persoonsgegevens, geen tijdstempels, geen netwerk.
*/
(function () {
  "use strict";

  var VERSIE = "v0.8";
  var CFG = window.SETTINGS || {};
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SNEL = false;
  function ms(n) { return SNEL ? 0 : (reduced ? Math.min(n, 250) : n); }
  function knopNaam(code) {
    if (!CFG.KNOPNAMEN || !CFG.knoppenKaart || !CFG.knoppenKaart[code]) return "";
    if (S.mbo === 4) return ""; /* MBO-niveau 4: de knopnaam is weggefaded */
    return " (" + CFG.knoppenKaart[code] + ")";
  }

  /* ---------- inhoud ---------- */
  var OBJECTEN = {
    gantry: { naam: "Gantry", acties: [
      { id: "vooraf", label: "Vooraf checken: wielen, zone, mensen en accu", fase: "A" }
    ] },
    touw: { naam: "Touwbediener (tweede medewerker)", acties: [
      { id: "touwVast", label: "Touw door de twee ogen, vaste knoop, aan de haak", fase: "A" },
      { id: "omhoog", label: "G1 met de handlier omhoog tot hij vrij hangt", fase: "A" },
      { id: "zakken", label: "Touw langzaam zakken tot de voeten op de grond staan", fase: "A" },
      { id: "haakLos", label: "Haak helemaal los en de zone uit", fase: "A" },
      { id: "haakVast", label: "Haak vast, klep dicht", fase: "B" },
      { id: "spanning", label: "Touw op spanning, zonder te tillen", fase: "B" },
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
      { id: "accuErin", label: "Docent: accu van opzij in de zijkant van de romp erin tot de klik, klemmen vast", fase: "A" },
      { id: "accuZelfIn", label: "Zelf de accu erin doen", fase: "A", afleider: true },
      { id: "accuAan", label: "Accu aanzetten: kort drukken, dan langer dan 2 s vasthouden", fase: "A" },
      { id: "accuUit", label: "Accu uitzetten", fase: "B" },
      { id: "accuEruit", label: "Docent: accu eruit (met twee handen) en naar de laadplek", fase: "B" },
      { id: "accuZelfUit", label: "Zelf de accu eruit halen", fase: "B", afleider: true }
    ] },
    remote: { naam: "Afstandsbediening", acties: [
      { id: "remoteAan", label: "Afstandsbediening aanzetten: kort, dan langer dan 2 s drukken", fase: "A" },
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
  /* Rolkeuze: wie doet deze stap? (A1, A2, A10, A12, B3, B4). De touwbediener is de tweede medewerker, nooit een student. */
  var ROL = { touwVast: "touw", omhoog: "touw", zakken: "touw", vrij: "begeleider", haakLos: "touw", aanhakenVraag: "begeleider", haakVast: "touw", spanning: "touw" };
  var ROL_KAART = { touw: "A1", omhoog: "A2", zakken: "A10", vrij: "A12", haakLos: "A12", aanhakenVraag: "B3", haakVast: "B3", spanning: "B4" };
  var ROL_NAAM = { student: "Student-bediener (jij)", touw: "Touwbediener (tweede medewerker)", begeleider: "Begeleider" };
  var ROL_KEUZE = ["student", "touw", "begeleider"];
  /* Niveau 4 «reden kiezen» (v1.3 r.89, inhoudelijk letterlijk); op niveau 2/3 alleen als optie. */
  var REDENEN = {
    hang: { na: "omhoog", vraag: "Waarom hangt de G1 bij het opstarten?", ladder: "redenHang", opties: [
      { t: "Dan is de accu lichter." },
      { t: "Als er iets misgaat, valt hij niet.", goed: true },
      { t: "Dan hoor je de enkels beter tikken." }] },
    spanning: { na: "spanning", vraag: "Waarom eerst het touw op spanning?", ladder: "redenSpanning", opties: [
      { t: "Bij dempen worden de motoren slap. Het touw houdt hem dan vast.", goed: true },
      { t: "Dan is de accu sneller uit." },
      { t: "Dan kan de begeleider beter zien." }] },
    zone: { na: "haakLos", vraag: "Waarom staat de touwbediener buiten de zone?", ladder: "redenZone", opties: [
      { t: "Dan kan de touwbediener sneller bijsturen." },
      { t: "Dan heeft de begeleider meer ruimte." },
      { t: "Bij het losse lopen mag niemand binnen het bereik van de G1 staan.", goed: true }] }
  };
  function redenNa(stap) {
    var gevonden = null;
    Object.keys(REDENEN).forEach(function (k) { if (REDENEN[k].na === stap) gevonden = k; });
    return gevonden;
  }
  function groep(id) { return (S.ronde && S.ronde.fase === "B" ? GROEP_B : GROEP_A)[id]; }

  /* v0.6: één zin voor de wacht (Onderwijskundige 5-12 06:44, punt 4). */
  var WACHTZIN = "Na het aanzetten wacht je ongeveer 1 minuut. Na het dempen wacht je niet: meteen de klaarstand.";
  var FOUT_ZIN = "Gelukt, maar met fouten. Probeer het nog een keer zonder fouten.";
  var GOED_ZIN = "Gelukt: alles in de goede volgorde en met de goede persoon.";
  var WEEK5_ZIN = "In de toets van week 5 doe je de hele route.";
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
    opstartwacht: ["Alles staat aan. Wat kies je nu: wachten, dempen of de klaarstand?",
      "De G1 heeft tijd nodig om op te starten.",
      "Luister naar de enkels. Je hoort ze één keer tikken.",
      WACHTZIN],
    neerzetten: ["De G1 staat in de klaarstand en hangt nog. Hoe komt hij veilig op de vloer?",
      "Het touw bedien jij niet. Wie wel?",
      "De begeleider zegt «Zakken». De touwbediener laat het touw langzaam zakken.",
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
    rolTouw: ["Wie bedient het touw en de handlier?",
      "Denk aan de rollen bij het frame. Jij bent de student-bediener.",
      "Het touw bedient de touwbediener (tweede medewerker).",
      "De touwbediener is een medewerker van school, nooit een student. Kies de touwbediener."],
    rolBegeleider: ["Wie geeft dit teken?",
      "De begeleider staat bij de zone en kijkt mee.",
      "Het teken geeft de begeleider. De touwbediener doet het touw.",
      "Kies de begeleider. Jij bent de student-bediener en doet de afstandsbediening."],
    accuLeeg: ["De accu staat aan. Wat zie je aan de vier ledjes van de accu?",
      "Kijk hoeveel ledjes branden.",
      "Er knippert maar één ledje.",
      "Eén knipperend ledje betekent: de accu is bijna leeg. Niet doorgaan. Wie roep je?"],
    redenHang: ["Waarom hangt de G1 bij het opstarten?",
      "Wat kan er misgaan bij het opstarten?",
      "Als de G1 wegvalt, kan hij omvallen.",
      "Hij hangt aan het touw. Dan valt hij niet als er iets misgaat."],
    redenSpanning: ["Wat gebeurt er met de motoren als je dempt?",
      "Bij dempen worden de motoren slap.",
      "Wat houdt de G1 dan overeind?",
      "Het touw houdt hem vast. Daarom eerst het touw op spanning."],
    redenZone: ["Wat kan een losse G1 doen als hij loopt?",
      "Een lopende G1 beweegt verder dan je denkt.",
      "Wie hoort er dan niet binnen het bereik van de G1 te staan?",
      "Bij het losse lopen mag niemand binnen het bereik van de G1 staan. Ook de touwbediener niet."],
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

  /* route: {deel, rang} voor het slaagcriterium (rang 1 = niveau 1, 2 = niveau 2 en 3, 4 = niveau 4); reden: niveau 4 verplicht. */
  /* Aantal stappen per v1.3: A1–A9 = 9, B4–B8 = 5, A1–A12 = 12, B1–B8 = 8. Niveau 4: drie redenstappen (2 bij starten, 1 bij afsluiten). */
  var STAPPEN_N = { r1: 9, r2: 5, r3: 12, r4: 8, r10: 12, r11: 8 };
  var REDEN_N = { r10: 2, r11: 1 };
  function stapWoord(n) { return n + (n === 1 ? " stap" : " stappen"); }
  function doelTekst(zin, id) {
    var s = zin + (STAPPEN_N[id] ? ": " + stapWoord(STAPPEN_N[id]) + "." : ".");
    if (REDEN_N[id]) s += " Je kiest bij " + stapWoord(REDEN_N[id]) + " de reden.";
    return s;
  }
  var RONDES = [
    { id: "r1", niveau: 1, naam: "Eerste keer hangen", fase: "A", stappen: A_KORT, route: { deel: "A", rang: 2 }, doel: doelTekst("Start de G1 hangend tot de klaarstand", "r1") },
    { id: "r2", niveau: 1, naam: "Na de klaarstand", fase: "B", stappen: B_KORT, route: { deel: "B", rang: 2 }, doel: doelTekst("Sluit de hangende G1 veilig af", "r2") },
    { id: "r3", niveau: 2, naam: "Op de vloer", fase: "A", stappen: A_VOL, route: { deel: "A", rang: 3 }, doel: doelTekst("Start de G1 en zet hem veilig op de vloer", "r3") },
    { id: "r4", niveau: 2, naam: "Einde van de les", fase: "B", stappen: B_VOL, route: { deel: "B", rang: 3 }, doel: doelTekst("Sluit de lopende G1 veilig af", "r4") },
    { id: "r5", niveau: 2, naam: "Maandagochtend", fase: "A", stappen: A_KORT, probleem: "geenTweede", doel: "Start de G1 hangend tot de klaarstand." },
    { id: "r6", niveau: 2, naam: "Nieuwe groep", fase: "A", stappen: A_KORT, probleem: "liggend", doel: "Start de G1 hangend tot de klaarstand." },
    { id: "r7", niveau: 3, naam: "Opruimen", fase: "B", stappen: B_VOL, probleem: "tillen", doel: "Sluit de lopende G1 veilig af." },
    { id: "r8", niveau: 2, naam: "Vrijdagmiddag", fase: "A", stappen: A_KORT, probleem: "geenTik", doel: "Start de G1 hangend tot de klaarstand." },
    { id: "r9", niveau: 2, naam: "Accu bijna leeg", fase: "A", stappen: A_KORT, probleem: "accuLeeg", doel: "Start de G1 hangend tot de klaarstand." },
    { id: "r10", niveau: 4, naam: "Zonder hulp: starten", fase: "A", stappen: A_VOL, route: { deel: "A", rang: 4 }, reden: true, doel: doelTekst("Start de G1 en zet hem veilig op de vloer", "r10") },
    { id: "r11", niveau: 4, naam: "Zonder hulp: afsluiten", fase: "B", stappen: B_VOL, route: { deel: "B", rang: 4 }, reden: true, doel: doelTekst("Sluit de lopende G1 veilig af", "r11") }
  ];
  var SITUATIES = ["r5", "r6", "r7", "r8", "r9"];
  function kaartDoel(r) {
    var s = r.fase === "A" ? "Doel: de G1 starten" : "Doel: de G1 afsluiten";
    if (STAPPEN_N[r.id]) s += " · " + stapWoord(STAPPEN_N[r.id]);
    if (REDEN_N[r.id]) s += " · reden bij " + stapWoord(REDEN_N[r.id]);
    return s;
  }
  function rondeMerk(r) {
    if (r.probleem) return r.stappen === B_VOL ? "Situatie · hele route" : "Situatie · korte route";
    if (r.reden) return "Hele route, met redenen";
    if (r.stappen === A_KORT || r.stappen === B_KORT) return "Korte route";
    return "Hele route";
  }
  var STOP_GOED = {
    geenTweede: "Zonder tweede medewerker beweegt de G1 vandaag niet. Roep de docent.",
    geenTik: "Geen tikken, ook niet na nog ongeveer 30 seconden: de opstart is mislukt. Niet doorgaan. Roep de docent.",
    accuLeeg: "Op de accu knippert maar één ledje: de accu is bijna leeg. Niet doorgaan. Roep de docent."
  };
  var BADGE = { A: "Veilig gestart", B: "Veilig afgesloten", stop: "Veilig gestopt" };
  var SLAAGTEKST = "Klaar voor de echte G1? Vraag je docent. Daarna oefen je in VR en dan met de echte G1.";

  /* Uitleg bij het eerste gebruik van de afstandsbediening (knop, geen tooltip; werkt met toetsenbord en touch). */
  var WOORDEN = [
    ["Dempen", "De motoren van de G1 worden slap. Het touw houdt hem dan vast."],
    ["Klaarstand", "De G1 is opgestart en staat klaar voor de volgende stap."],
    ["Stick", "De hendel op de afstandsbediening waarmee je de G1 laat lopen. Laat je hem los, dan staat de G1 stil."],
    ["DL-lampje", "Het lampje rechts op de afstandsbediening. Brandt het, dan is de afstandsbediening verbonden."]
  ];

  /* ---------- toestand ---------- */
  var S = { scherm: "intro", gehaald: {}, erfenis: null, woorden: { open: false, gezien: false, auto: false, tipsGezien: {}, tip: null, tipOpen: false }, mbo: 0, mboVast: false, voortgang: {}, reeks: { A: 0, B: 0 }, foutloos: {}, migreerd: false, nieuwKlaar: false, ronde: null, R: null, gekozenObj: null, coach: null, nieuwNiveau: 0, bevestigReset: false };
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
    if (n === 4) return niveauOpen(3) && !!(S.gehaald.r3 && S.gehaald.r4 && S.gehaald.r7);
    return false;
  }
  /* Slaagcriterium (v1.3 r.91-92, Onderwijskundige 06:19): eigen niveau = MBO-niveau 2, 3 of 4. */
  var SITUATIES_MBO = { 2: ["r5", "r6", "r8", "r9"], 3: SITUATIES, 4: SITUATIES };
  function legeVoortgang() { return { gehaald: {}, reeks: { A: 0, B: 0 }, foutloos: {} }; }
  function vgVan(n) {
    n = n || S.mbo;
    if (!n) return legeVoortgang();
    if (!S.voortgang[n]) S.voortgang[n] = legeVoortgang();
    return S.voortgang[n];
  }
  function syncReeks() {
    var v = vgVan();
    S.reeks = v.reeks; S.foutloos = v.foutloos;
    S.gehaald = S.mbo ? v.gehaald : {}; /* badges horen bij het gekozen niveau (v0.6) */
  }
  function situatiesVan(n) { return SITUATIES_MBO[n || S.mbo] || []; }
  function criterium(n) {
    n = n || S.mbo;
    if (!n) return { A: 0, B: 0, sit: 0, sitTotaal: 0, mbo: 0, klaar: false };
    var v = vgVan(n), lijst = situatiesVan(n);
    var sit = lijst.filter(function (id) { return !!v.foutloos[id]; }).length;
    var A = Math.min(2, v.reeks.A), B = Math.min(2, v.reeks.B);
    return { A: A, B: B, sit: sit, sitTotaal: lijst.length, mbo: n, klaar: A >= 2 && B >= 2 && sit === lijst.length };
  }
  function teltVoorReeks(r) { return !!(r && r.route && S.mbo && r.route.rang === S.mbo); }
  function badgeAantal() { return Object.keys(S.gehaald).length; }

  /* Voortgang: alleen localStorage, één sleutel, geen persoonsgegevens. */
  var OPSLAG_SLEUTEL = "rw-oefengames:g1-opstarten:v1";
  var OPSLAG_SCHEMA = 4;
  var opslagOk = true;
  var geheugen = null; // fallback als opslag geblokkeerd is
  function openLijst() { var o = [1]; if (niveauOpen(2)) o.push(2); if (niveauOpen(3)) o.push(3); if (niveauOpen(4)) o.push(4); return o; }
  function geldigGehaald(g) {
    var uit = {}, namen = { "Veilig gestart": 1, "Veilig afgesloten": 1, "Veilig gestopt": 1 };
    if (!g || typeof g !== "object") return uit;
    Object.keys(g).forEach(function (id) { if (rondeById(id) && namen[g[id]]) uit[id] = g[id]; });
    return uit;
  }
  function geldigeReeks(r) {
    var uit = { A: 0, B: 0 };
    if (r && typeof r === "object") ["A", "B"].forEach(function (k) { var n = r[k]; if (typeof n === "number" && n >= 0 && n <= 2 && n === Math.floor(n)) uit[k] = n; });
    return uit;
  }
  function geldigFoutloos(f) {
    var uit = {};
    if (f && typeof f === "object") Object.keys(f).forEach(function (id) { if (rondeById(id) && f[id] === true) uit[id] = true; });
    return uit;
  }
  function geldigMbo(n) { return n === 2 || n === 3 || n === 4 ? n : 0; }
  function geldigeVoortgang(v) {
    var uit = {};
    [2, 3, 4].forEach(function (n) {
      var bron = v && typeof v === "object" ? v[n] || v[String(n)] : null;
      uit[n] = { gehaald: geldigGehaald(bron && bron.gehaald), reeks: geldigeReeks(bron && bron.reeks), foutloos: geldigFoutloos(bron && bron.foutloos) };
    });
    return uit;
  }
  /* Migratie. Schema 1 (v0.1-v0.3) en 2 (v0.4): badges zonder niveau -> «erfenis»: ze gaan naar het eerste niveau dat de student kiest, en nergens anders heen.
     Schema 3 (v0.5): badges stonden gedeeld; ze gaan naar het opgeslagen MBO-niveau (of als erfenis, als dat nog niet gekozen was). Reeksen blijven per niveau. */
  function migreer(d) {
    if (!d || typeof d !== "object") return null;
    if (d.schema === 4) return d;
    if (d.schema === 3) {
      var m = geldigMbo(d.mbo), v = geldigeVoortgang(d.voortgang), g = geldigGehaald(d.gehaald);
      if (m) { Object.keys(g).forEach(function (id) { v[m].gehaald[id] = g[id]; }); return { schema: 4, mbo: m, voortgang: v, erfenis: null, migreerd: true }; }
      return { schema: 4, mbo: 0, voortgang: v, erfenis: g, migreerd: true };
    }
    if (d.schema === 1 || d.schema === 2) return { schema: 4, mbo: 0, voortgang: {}, erfenis: geldigGehaald(d.gehaald), migreerd: true };
    return null;
  }
  function claimErfenis(n) {
    if (!S.erfenis || !Object.keys(S.erfenis).length) { S.erfenis = null; return; }
    var v = vgVan(n);
    Object.keys(S.erfenis).forEach(function (id) { if (!v.gehaald[id]) v.gehaald[id] = S.erfenis[id]; });
    S.erfenis = null;
  }
  function leesOpslag() {
    try {
      var raw = window.localStorage.getItem(OPSLAG_SLEUTEL);
      opslagOk = true;
      if (!raw) return;
      var d = migreer(JSON.parse(raw));
      if (!d) return;
      S.voortgang = geldigeVoortgang(d.voortgang);
      S.erfenis = d.erfenis && typeof d.erfenis === "object" && Object.keys(geldigGehaald(d.erfenis)).length ? geldigGehaald(d.erfenis) : null;
      if (!S.mboVast) S.mbo = geldigMbo(d.mbo);
      syncReeks();
      if (d.migreerd) { S.migreerd = true; schrijfOpslag(); }
    } catch (fout) { opslagOk = false; }
  }
  function schrijfOpslag() {
    [2, 3, 4].forEach(function (n) { vgVan(n); }); /* altijd alle drie de niveaus in de opslag, ook leeg */
    var data = { schema: OPSLAG_SCHEMA, mbo: S.mbo || 0, voortgang: S.voortgang, erfenis: S.erfenis, open: openLijst() };
    try { window.localStorage.setItem(OPSLAG_SLEUTEL, JSON.stringify(data)); opslagOk = true; return true; }
    catch (fout) { opslagOk = false; geheugen = data; return false; }
  }
  function wisOpslag() {
    var vast = S.mboVast, vastN = S.mbo;
    S.gehaald = {}; S.erfenis = null; S.voortgang = {}; S.reeks = { A: 0, B: 0 }; S.foutloos = {}; S.nieuwKlaar = false; S.nieuwNiveau = 0; geheugen = null;
    S.woorden = { open: false, gezien: false, auto: false, tipsGezien: {}, tip: null, tipOpen: false };
    S.mbo = vast ? vastN : 0; if (vast) syncReeks();
    try { window.localStorage.removeItem(OPSLAG_SLEUTEL); opslagOk = true; return true; }
    catch (fout) { opslagOk = false; return false; }
  }
  leesOpslag();
  (function leesUrlNiveau() {
    try {
      var q = parseInt(new URLSearchParams(window.location.search).get("niveau"), 10);
      if (q === 2 || q === 3 || q === 4) { S.mbo = q; S.mboVast = true; claimErfenis(q); syncReeks(); }
    } catch (fout) {}
  }());
  function kiesMbo(n) {
    if (S.mboVast) return;
    if (n !== 2 && n !== 3 && n !== 4) return;
    S.mbo = n; claimErfenis(n); S.nieuwKlaar = false; S.nieuwNiveau = 0; syncReeks(); schrijfOpslag();
  }


  /* ---------- hulpjes ---------- */
  function el(tag, cls, tekst) { var n = document.createElement(tag); if (cls) n.className = cls; if (tekst != null && tekst !== "") n.textContent = tekst; return n; }
  function knop(cls, id, tekst) { var b = el("button", cls, tekst); b.type = "button"; if (id) b.id = id; return b; }
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- geluid (v0.8, Erik 26-12-2026 03:13) ----------
     Web Audio API, zelf gemaakt, geen audiobestanden, geen netwerk (CSP connect-src 'none' blijft intact).
     Laag volume, korte rustige klanken. Nooit geluid vóór de eerste gebruikersinteractie.
     Ontbrekende of geblokkeerde AudioContext: stil verder, geen consolefout.
     Mute-voorkeur: eigen localStorage-sleutel (los van de voortgang), met geheugen-fallback. */
  var GELUID_SLEUTEL = "rw-oefengames:g1-opstarten:geluid";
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
  function ruis(ctx, t0, duur, vol, freq) {
    var n = Math.max(1, Math.floor(ctx.sampleRate * duur)), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = "bandpass"; f.frequency.value = freq || 1800; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + duur);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t0); src.stop(t0 + duur + 0.01);
  }
  var KLANKEN = {
    // zachte mechanische klik bij accu inschuiven/uitnemen
    accu: function (ctx, t) { ruis(ctx, t, 0.035, 0.048, 1700); toon(ctx, t, 210, 0.05, 0.032, "triangle", 120); ruis(ctx, t + 0.16, 0.028, 0.042, 2000); toon(ctx, t + 0.16, 320, 0.05, 0.028, "triangle", 180); },
    // subtiele mechanische klik bij haak/klep vast- of losmaken
    haak: function (ctx, t) { ruis(ctx, t, 0.025, 0.045, 2400); toon(ctx, t, 390, 0.045, 0.03, "triangle", 250); },
    // één kort neutraal piepje bij verbinden van de afstandsbediening (geen vast aantal piepjes)
    piep: function (ctx, t) { toon(ctx, t, 880, 0.11, 0.028, "sine"); },
    // subtiele bevestigingsklik bij een goede stap
    goed: function (ctx, t) { toon(ctx, t, 620, 0.07, 0.022, "sine", 700); },
    // zachte neutrale tik bij een fout (geen buzzer)
    fout: function (ctx, t) { toon(ctx, t, 300, 0.06, 0.026, "triangle", 260); },
    // kort vriendelijk akkoordje bij een foutloze ronde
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

  function logoSvg() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "logo"); s.setAttribute("viewBox", "0 0 240 240"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<g transform="translate(10 10)" fill="#E4002B"><path d="M0 0H149L202 53V102L133 140V54H0Z"/><path d="M0 78H60V220H0Z"/><path d="M70 80L212 220H128L70 162Z"/></g>';
    return s;
  }
  function badgeSvg() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 40 40"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<circle cx="20" cy="17" r="13" fill="#E4002B"/><path d="M12 28l-4 10 7-3 3 5 2-9z M28 28l4 10-7-3-3 5-2-9z" fill="#36404D"/><path d="M14 17l4 4 8-8" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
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
      badge: '<circle cx="12" cy="10" r="7.5" fill="#E4002B"/><path d="M8 16l-2 6 4-2 2 3 1-5M16 16l2 6-4-2-2 3-1-5" fill="#36404D"/><path d="M8.6 10l2.4 2.4 4.4-4.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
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
    merk.appendChild(el("span", "", "Begrijpen, bouwen en bedienen"));
    header.appendChild(merk);
    var bt = el("div", "badgeteller"); bt.id = "badgeteller";
    bt.appendChild(badgeSvg()); bt.appendChild(el("span", "", "Badges: " + badgeAantal()));
    header.appendChild(bt);
    header.appendChild(geluidKnop());
    header.appendChild(el("div", "versie", VERSIE + (CFG.docent ? " docent" : "") + (S.mbo ? " · niveau " + S.mbo : "")));
    app.appendChild(header);
    tekenGeluidKnop();
    app.appendChild(el("div", "regel"));
    var hoofd = el("div"); hoofd.id = "hoofd"; app.appendChild(hoofd);
    if ((S.scherm === "rondes" || S.scherm === "eind" || S.scherm === "spel") && !S.mbo) S.scherm = "intro";
    if (S.scherm === "intro") renderIntro(hoofd);
    else if (S.scherm === "rondes") renderRondes(hoofd);
    else if (S.scherm === "spel") renderSpel(hoofd);
    else if (S.scherm === "eind") renderEind(hoofd);
  }
  function updateTeller() { var t = document.querySelector("#badgeteller span"); if (t) t.textContent = "Badges: " + badgeAantal(); }

  function renderIntro(hoofd) {
    var held = el("div", "held"); held.id = "held";
    hoofd.appendChild(held);
    GANTRY.bouw(held, "breed");
    GANTRY.zet({ frame: "klaar", hangt: true, haak: "vast", spanning: true, touwbed: "in", accu: "robot", accuAan: true, remote: true });
    var tekst = el("div", "introtekst");
    tekst.appendChild(el("h1", "", "G1 veilig opstarten en afsluiten in de gantry"));
    tekst.appendChild(el("p", "lead", "Jij bent de student-bediener. Je hebt nog geen Behendigheidscertificaat G1. De touwbediener (tweede medewerker) is een medewerker van school, nooit een student. De begeleider kijkt mee. Doe het zelf, in de goede volgorde en met de goede persoon."));
    hoofd.appendChild(tekst);
    var stappen = el("div", "introstappen");
    [["kijk", "Kijk rond", "Tik op dingen in de hal."], ["hand", "Doe het zelf", "Te vroeg? Je ziet wat er gebeurt en krijgt een vraag."], ["badge", "Haal badges", "Nieuwe rondes gaan open. Elk deel 2 keer foutloos: klaar voor de echte G1."]].forEach(function (x) {
      var k = el("div", "introstap"); k.appendChild(icoon(x[0]));
      var t = el("div"); t.appendChild(el("strong", "", x[1])); t.appendChild(el("span", "", x[2])); k.appendChild(t);
      stappen.appendChild(k);
    });
    hoofd.appendChild(stappen);
    hoofd.appendChild(el("p", "meta", "Je oefent zelf, zonder AI. Je krijgt geen cijfer. Je mag fouten maken. Daarna: VR, en dan de echte G1."));
    hoofd.appendChild(el("p", "meta klein", opslagOk ? "Je voortgang blijft op dit apparaat bewaard. Op een schoolcomputer kun je opnieuw beginnen." : "Je voortgang wordt op dit apparaat niet bewaard."));
    var kopN = el("p", "kop niveautekst"); kopN.id = "niveau-vraag";
    if (S.mboVast) kopN.appendChild(document.createTextNode("Je docent heeft niveau " + S.mbo + " voor je gezet. Dat kun je niet wijzigen."));
    else kopN.appendChild(document.createTextNode("Kies je niveau. Dat is je opleiding: niveau 2, 3 of 4."));
    hoofd.appendChild(kopN);
    var gridN = el("div", "niveaus"); gridN.id = "niveaus";
    [{ n: 2, kort: "Niveau 2", lang: "Korte route: starten tot de klaarstand en kort afsluiten." },
     { n: 3, kort: "Niveau 3", lang: "Hele route: de G1 ook op de vloer zetten en weer aanhaken." },
     { n: 4, kort: "Niveau 4", lang: "Hele route, en je kiest zelf de reden bij drie stappen." }].forEach(function (x) {
      var b = knop(S.mbo === x.n ? "gekozen" : "", "niveau-" + x.n);
      b.appendChild(el("strong", "", x.kort));
      b.appendChild(el("span", "", x.lang));
      if (S.mboVast) b.disabled = true;
      else b.addEventListener("click", function () { kiesMbo(x.n); S.scherm = "rondes"; render(); focusEerste(); });
      gridN.appendChild(b);
    });
    hoofd.appendChild(gridN);
    var balk = el("div", "balk");
    if (S.mbo) {
      var b = knop("actie groot", "btn-start", "Naar de gantry");
      b.addEventListener("click", function () { S.scherm = "rondes"; render(); focusEerste(); });
      balk.appendChild(b);
    }
    var cr0 = el("a", "creditslink", "Credits"); cr0.href = "credits.html";
    balk.appendChild(cr0);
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
      dlg.appendChild(el("p", "", "Je badges en open rondes van alle niveaus op dit apparaat worden gewist. Dat kun je niet terugdraaien.")).id = "bevestig-tekst";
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
      var cr0 = criterium();
      var uitleg = cr0.klaar ? SLAAGTEKST : "Haal badges. Dan gaan nieuwe rondes open.";
      if (S.nieuwNiveau && !cr0.klaar) uitleg = "Nieuw: er zijn nieuwe rondes open. " + uitleg;
      hoofd.appendChild(el("p", "lead", uitleg));
      var vg = el("p", "meta klein voortgang", "Niveau " + S.mbo + (S.mboVast ? " (gezet door je docent)" : "") + " · deel A foutloos: " + cr0.A + " van 2 · deel B foutloos: " + cr0.B + " van 2 · situaties foutloos: " + cr0.sit + " van " + cr0.sitTotaal);
      vg.id = "voortgang";
      hoofd.appendChild(vg);
      if (S.mbo === 2) { var w5 = el("p", "meta week5", WEEK5_ZIN); w5.id = "week5"; hoofd.appendChild(w5); }
      if (!opslagOk) hoofd.appendChild(el("p", "meta klein", "Je voortgang wordt op dit apparaat niet bewaard."));
      var grid = el("div", "rondes");
      RONDES.forEach(function (r) {
        var open = niveauOpen(r.niveau);
        var k = knop("kaart", "ronde-" + r.id);
        if (S.gehaald[r.id]) k.className += " gehaald";
        k.appendChild(icoon(!open ? "slot" : (S.gehaald[r.id] ? "badge" : (r.fase === "A" ? "start" : "stop"))));
        var t = el("div", "kaarttekst");
        t.appendChild(el("em", "niveau", rondeMerk(r)));
        t.appendChild(el("strong", "", r.naam));
        var sub;
        if (!open) sub = r.niveau === 2 ? "Op slot: haal eerst de badges van de 2 rondes van de korte route" : (r.niveau === 3 ? "Op slot: haal eerst 2 badges van de hele route of een situatie" : "Op slot: haal eerst de badges van de hele route en de situatie bij het afsluiten");
        else if (S.gehaald[r.id]) sub = "Badge: " + S.gehaald[r.id] + " (nog eens spelen)";
        else sub = kaartDoel(r);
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
    if (!S.mboVast && !S.bevestigReset) {
      var nb = knop("sec", "btn-niveau", "Ander niveau");
      nb.addEventListener("click", function () { S.bevestigReset = false; S.scherm = "intro"; render(); focusEerste(); });
      balk.appendChild(nb);
    }
    if (!S.bevestigReset) {
      var rb = knop("sec", "btn-reset", "Opnieuw beginnen");
      rb.addEventListener("click", function () { S.bevestigReset = true; render(); });
      balk.appendChild(rb);
    }
    if (!S.bevestigReset && criterium().klaar) {
      var eb = knop("actie", "btn-eind", "Eindscherm");
      eb.addEventListener("click", function () { S.scherm = "eind"; render(); focusEerste(); });
      balk.appendChild(eb);
    }
    var cr = el("a", "creditslink", "Credits"); cr.href = "credits.html";
    balk.appendChild(cr);
    app.appendChild(balk);
    S.nieuwNiveau = 0;
  }

  /* ---------- eindscherm: klaar voor de echte G1? (v1.3 r.91-92) ---------- */
  function renderEind(hoofd) {
    var held = el("div", "held"); held.id = "held";
    hoofd.appendChild(held);
    GANTRY.bouw(held, "breed");
    GANTRY.zet({ frame: "klaar", hangt: true, haak: "vast", spanning: true, touwbed: "in", accu: "robot", accuAan: true, remote: true });
    var tekst = el("div", "introtekst eind"); tekst.id = "eindtekst";
    tekst.appendChild(el("h1", "", "Klaar voor de echte G1? Vraag je docent."));
    tekst.appendChild(el("p", "lead", "Je deed deel A en deel B elk 2 keer na elkaar foutloos, in de goede volgorde en met de goede persoon. Ook alle situaties gingen goed."));
    if (S.mbo === 2) {
      var extra = el("p", "lead week5", WEEK5_ZIN);
      extra.id = "week5";
      tekst.appendChild(extra);
    }
    tekst.appendChild(el("p", "meta", "Deze oefening is geen toets en geen bewijs. Je docent beslist. Daarna: VR, en dan de echte G1 met een begeleider en een tweede medewerker."));
    hoofd.appendChild(tekst);
    var balk = el("div", "balk");
    var b = knop("actie groot", "btn-eind-terug", "Naar de rondes");
    b.addEventListener("click", function () { S.nieuwKlaar = false; S.scherm = "rondes"; render(); focusEerste(); });
    balk.appendChild(b);
    var cr = el("a", "creditslink", "Credits"); cr.href = "credits.html";
    balk.appendChild(cr);
    app.appendChild(balk);
  }

  /* ---------- ronde starten ---------- */
  function nieuweWereld(r) {
    var w = { checked: false, touwbed: r.probleem === "geenTweede" ? "weg" : "in", haak: "los", spanning: false, vastGezegd: false, hangt: false, frame: "t33", dx: 0,
      accu: "kar", accuAan: false, remote: false, gewacht: false, gedempt: false, klaarstand: false, stapt: false, helper: false, geenTik: false, accuLeeg: false };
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
      vraag: false, beantwoord: false, touwGeprobeerd: false,
      fout: false, rol: null, reden: null, optReden: [], eind: null, redenGoed: {} };
    S.gekozenObj = null; S.woorden.open = false;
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
    if (window.ResizeObserver) { try { new ResizeObserver(function () { legScene(); }).observe(sc); } catch (e) {} }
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
    return { frame: w.stapt ? "stapR" : w.frame, dx: w.dx, hangt: w.hangt, haak: w.haak, spanning: w.spanning, touwbed: w.touwbed, accu: w.accu, accuAan: w.accuAan, accuLeeg: w.accuLeeg, remote: w.remote, helper: w.helper };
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

  /* De scène krimpt of groeit als paneel of coach van hoogte veranderen: labels opnieuw leggen. */
  function legScene() { if (window.GANTRY && GANTRY.legTags) GANTRY.legTags(); }
  function tekenPaneel(focusId) {
    tekenPaneelBinnen(focusId);
    /* Eerste keer vanzelf open, maar alleen als de scène dan groot genoeg blijft (kleine telefoon: de knop blijft staan). */
    if (S.woorden.open && S.woorden.auto) {
      var sc = document.getElementById("scene"), h = document.getElementById("hoofd");
      if (sc && h && (sc.clientHeight < 150 || h.scrollHeight > h.clientHeight + 1)) { S.woorden.open = false; S.woorden.auto = false; tekenPaneelBinnen(focusId); }
    }
    legScene();
  }
  function tekenPaneelBinnen(focusId) {
    var p = document.getElementById("paneel");
    if (!p) return;
    p.innerHTML = "";
    var R = S.R;
    if (R.klaar) {
      var kreeg = !R.fout && !!S.gehaald[S.ronde.id];
      var bb = el("div", kreeg ? "badgebox onthul" : "eindbox");
      var tx = el("div");
      if (kreeg) { bb.appendChild(badgeSvg()); feest(); tx.appendChild(el("strong", "", "Badge: " + R.uitkomst)); }
      else tx.appendChild(el("strong", "", "Ronde klaar"));
      tx.appendChild(el("p", "slottekst", R.fout ? FOUT_ZIN : (R.uitkomst === BADGE.stop ? "Je zag het probleem en je ging niet verder. Dat is veilig werken." : GOED_ZIN)));
      if (R.reeksTekst) tx.appendChild(el("p", "reekstekst", R.reeksTekst));
      if (S.mbo === 2 && S.ronde.fase === "B") { var w5 = el("p", "week5", WEEK5_ZIN); w5.id = "week5"; tx.appendChild(w5); }
      bb.appendChild(tx);
      p.appendChild(bb);
      var rij = el("div", "knoppen"); rij.style.marginTop = "4px";
      var vol = knop("chip", "btn-verder", "Kies een nieuwe ronde");
      vol.addEventListener("click", function () { S.nieuwKlaar = false; S.scherm = "rondes"; render(); focusEerste(); });
      if (S.nieuwKlaar) {
        var ek = knop("chip", "btn-eind", "Eindscherm");
        ek.addEventListener("click", function () { S.scherm = "eind"; render(); focusEerste(); });
        rij.appendChild(ek);
      }
      rij.appendChild(vol);
      p.appendChild(rij);
      (S.nieuwKlaar ? p.querySelector("#btn-eind") : vol).focus();
      return;
    }
    if (R.reden) {
      var rd = REDENEN[R.reden.k];
      var kopR = el("p", "kop"); kopR.appendChild(el("span", "objnaam", "Reden")); kopR.appendChild(document.createTextNode(rd.vraag + (R.reden.verplicht ? "" : " (mag je overslaan)")));
      kopR.id = "reden-vraag";
      p.appendChild(kopR);
      var gr = el("div", "knoppen acties redenen");
      rd.opties.forEach(function (o, ix) {
        var b = knop("", "reden-" + ix, o.t);
        b.addEventListener("click", function () { antwoordReden(ix); });
        if (R.bezig) b.disabled = true;
        gr.appendChild(b);
      });
      if (!R.reden.verplicht) {
        var os = knop("terug", "reden-over", "Overslaan");
        os.addEventListener("click", function () { R.reden = null; tekenPaneel(); });
        gr.appendChild(os);
      }
      p.appendChild(gr);
      if (focusId) { var fr = document.getElementById(focusId); if (fr && !fr.disabled) fr.focus(); }
      return;
    }
    if (R.rol) {
      var kopL = el("p", "kop"); kopL.appendChild(el("span", "objnaam", "Rol")); kopL.appendChild(document.createTextNode(ROL[R.rol.actie] === "touw" ? "Wie doet het touw?" : "Wie geeft het teken?"));
      kopL.id = "rol-vraag";
      p.appendChild(kopL);
      var gl = el("div", "knoppen rollen");
      ROL_KEUZE.forEach(function (k) {
        var b = knop("chip rol", "rol-" + k, ROL_NAAM[k]);
        b.addEventListener("click", function () { kiesRol(k); });
        if (R.bezig) b.disabled = true;
        gl.appendChild(b);
      });
      p.appendChild(gl);
      if (focusId) { var fl = document.getElementById(focusId); if (fl && !fl.disabled) fl.focus(); }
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
      var kop = el("p", "kop"); kop.appendChild(el("span", "objnaam", OBJECTEN[S.gekozenObj].naam)); kop.appendChild(document.createTextNode("Wat kies je?"));
      if (S.gekozenObj === "remote") {
        var open = S.woorden.open;
        var wb = knop("uitlegknop", "btn-woorden", open ? "Verberg uitleg" : "Wat betekent dit?");
        wb.setAttribute("aria-expanded", open ? "true" : "false"); wb.setAttribute("aria-controls", "woorden-uitleg");
        wb.addEventListener("click", function () { S.woorden.open = !S.woorden.open; S.woorden.auto = false; tekenPaneel("btn-woorden"); });
        kop.appendChild(wb);
      }
      p.appendChild(kop);
      grid.className = "knoppen acties";
      actiesVan(S.gekozenObj).forEach(function (a) {
        var b = knop("", "act-" + a.id, actieLabel(a));
        b.addEventListener("click", function () { doeActie(a.id); });
        if (R.bezig) b.disabled = true;
        grid.appendChild(b);
      });
      var t = knop("terug", "btn-hal", "← Terug naar de hal");
      t.addEventListener("click", function () { var o = S.gekozenObj; S.gekozenObj = null; S.woorden.open = false; tekenWereld(); tekenPaneel("obj-" + o); });
      if (R.bezig) t.disabled = true;
      grid.appendChild(t);
    }
    /* Optionele reden op niveau 1-3 (niveau 4: verplicht, zie hierboven). */
    (R.optReden || []).forEach(function (k) {
      var ob = knop("chip optie", "reden-opt-" + k, "Waarom? " + REDENEN[k].vraag);
      ob.addEventListener("click", function () {
        R.optReden = R.optReden.filter(function (x) { return x !== k; });
        R.reden = { k: k, verplicht: false }; tekenPaneel("reden-0");
      });
      if (R.bezig) ob.disabled = true;
      grid.appendChild(ob);
    });
    p.appendChild(grid);
    if (S.gekozenObj === "remote") {
      var ub = el("div", "woordenuitleg"); ub.id = "woorden-uitleg"; ub.setAttribute("role", "region"); ub.setAttribute("aria-label", "Uitleg van woorden");
      if (!S.woorden.open) ub.hidden = true;
      WOORDEN.forEach(function (x) { var q = el("p"); q.appendChild(el("strong", "", x[0] + ": ")); q.appendChild(document.createTextNode(x[1])); ub.appendChild(q); });
      p.appendChild(ub);
    }
    if (focusId) { var f = document.getElementById(focusId); if (f && !f.disabled) f.focus(); }
  }

  function kiesObject(id, viaKnop) {
    if (!S.R || S.R.klaar || S.R.bezig || !zichtbaarObj(id)) return;
    if (S.R.reden && S.R.reden.verplicht) return;
    S.R.rol = null; S.R.reden = null;
    if (id === "touw" && S.R.w.touwbed === "weg") S.R.touwGeprobeerd = true;
    S.gekozenObj = id;
    if (id === "remote" && !S.woorden.gezien) { S.woorden.gezien = true; S.woorden.open = true; S.woorden.auto = true; }
    else if (id !== "remote") S.woorden.open = false;
    tekenWereld();
    var eerste = actiesVan(id)[0];
    tekenPaneel(eerste ? "act-" + eerste.id : null);
  }

  var WOORD_ACTIE = { dempen: "Dempen", klaar: "Klaarstand", stickLos: "Stick" };
  function woordUitleg(naam) {
    for (var i = 0; i < WOORDEN.length; i++) if (WOORDEN[i][0] === naam) return WOORDEN[i][1];
    return "";
  }
  function eersteWoord(id) {
    var naam = WOORD_ACTIE[id];
    if (!naam || (S.woorden.tipsGezien && S.woorden.tipsGezien[naam])) return null;
    return naam;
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
    if (m.woord && woordUitleg(m.woord)) {
      if (!S.woorden.tipsGezien) S.woorden.tipsGezien = {};
      S.woorden.tipsGezien[m.woord] = true;
      var open = !!S.woorden.tipOpen && S.woorden.tip === m.woord;
      var wb = knop("woordtip", "btn-woordtip", open ? "Verberg: " + m.woord.toLowerCase() : "Wat is " + m.woord.toLowerCase() + "?");
      wb.setAttribute("aria-expanded", open ? "true" : "false");
      wb.setAttribute("aria-controls", "coach-woord");
      wb.addEventListener("click", function () {
        S.woorden.tipOpen = !(S.woorden.tipOpen && S.woorden.tip === m.woord);
        S.woorden.tip = m.woord;
        tekenCoach();
      });
      c.appendChild(wb);
      var box = el("div", "woorduitleg"); box.id = "coach-woord"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Uitleg: " + m.woord);
      if (!open) box.hidden = true;
      box.appendChild(el("p", "", m.woord + ": " + woordUitleg(m.woord)));
      c.appendChild(box);
    }
    if (CFG.docent && S.R && !S.R.klaar) {
      var v = S.R.stappen[S.R.i], a = null;
      for (var k in OBJECTEN) OBJECTEN[k].acties.forEach(function (x) { if (x.id === v) a = { obj: OBJECTEN[k].naam, x: x }; });
      var d = el("p", "docentregel");
      d.appendChild(el("span", "label", "Docent"));
      d.appendChild(document.createTextNode(actiefProbleem() && STOP_GOED[actiefProbleem()] ? "Goed besluit: Stoppen en docent roepen." :
        (a ? "Volgende stap: " + a.obj + " → " + actieLabel(a.x) + (ROL[v] ? " · rol: " + ROL_NAAM[ROL[v]] : "") : "")));
      c.appendChild(d);
    }
    legScene();
  }
  function zegt(soort, regels, woord) { S.coach = { soort: soort, regels: regels, woord: woord || null }; if (woord) { S.woorden.tip = woord; S.woorden.tipOpen = false; } tekenCoach(); }

  function touwTekst(w) {
    if (w.haak === "los") return "haak los";
    if (!w.spanning) return "aan de haak, klep dicht";
    return w.vastGezegd ? "op spanning, «Vast»" : "op spanning";
  }
  function accuTekst(w) {
    if (w.accu === "kar") return "op de kar";
    if (w.accu === "lader") return "op de laadplek";
    return w.accuAan ? (w.accuLeeg ? "erin, aan, één ledje knippert" : "erin, aan") : "erin, uit";
  }
  function tekenWereld() {
    var R = S.R; if (!R) return; var w = R.w;
    GANTRY.gekozen(S.gekozenObj);
    var st = document.getElementById("status");
    if (!st) return;
    st.textContent = "";
    [["touw", "Touw", touwTekst(w)], ["accu", "Accu", accuTekst(w)], ["remote", "Afstandsbediening", w.remote ? "aan, DL-lampje brandt" : "uit"]].forEach(function (d) {
      var pil = el("span", "pil pil-" + d[0]);
      if (d[0] === "remote") { var i = el("i", "stip" + (w.remote ? " aan" : "")); pil.appendChild(i); }
      pil.appendChild(el("b", "", d[1] + ": ")); pil.appendChild(document.createTextNode(d[2]));
      st.appendChild(pil);
    });

    var g1 = w.stapt ? "stapt op de plaats" : (w.hangt ? "hangt vrij aan het touw" : (w.haak === "vast" ? "staat op de vloer, aan het touw" : "staat op de vloer"));
    var houding = w.stapt ? "" : (w.frame === "klaar" ? ", in de klaarstand" : (w.frame === "slap" ? ", armen en benen hangen slap" : ", armen en benen hangen nog niet rustig"));
    var t = "In de hal: de G1 " + g1 + houding + (w.gedempt ? ", gedempt" : "") + ". Rond de gantry ligt de zone.";
    t += w.touwbed === "weg" ? " Er is geen touwbediener." : (w.touwbed === "in" ? " De touwbediener (tweede medewerker) staat bij de gele handlier met slinger. De haak is rood, met een klep." : " De touwbediener staat buiten de zone.");
    if (w.helper) t += " Een medestudent staat bij de zone en vraagt iets.";
    if (w.accuLeeg) t += " Op de accu knippert maar één van de vier ledjes.";
    t += " De begeleider staat naast je. Op de kar liggen de afstandsbediening en de accu, onderin is de laadplek.";
    document.getElementById("scenetekst").textContent = t;
    if (window.GANTRY && GANTRY.legTags) GANTRY.legTags();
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
    var key = R.reden ? REDENEN[R.reden.k].ladder : (R.rol ? (ROL[R.rol.actie] === "touw" ? "rolTouw" : "rolBegeleider") : (actiefProbleem() || R.ladder.key || huidigeGroep()));
    if (!key) return;
    var regel;
    if (R.ladder.key !== key) { R.ladder.key = key; R.ladder.level = 0; regel = ladderRegel(key, 0); }
    else regel = stapHoger(key);
    zegt("vraag", [regel]);
  }
  /* Elke fout (gevolg of fout redenantwoord) breekt de reeks foutloos van dit deel. */
  function foutGemaakt() {
    var R = S.R; if (!R) return;
    R.fout = true;
    speel("fout");
    var rt = S.ronde.route;
    if (teltVoorReeks(S.ronde) && vgVan().reeks[rt.deel] !== 0) { vgVan().reeks[rt.deel] = 0; syncReeks(); schrijfOpslag(); }
  }
  function gevolg(tekst, key, opts) {
    opts = opts || {};
    foutGemaakt();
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
    if (p === "accuLeeg" && w.accuLeeg) return "accuLeeg";
    if ((p === "liggend" || p === "tillen") && R.vraag && !R.beantwoord) return p;
    return null;
  }

  /* ---------- acties ---------- */
  function doeActie(id) {
    var R = S.R; if (!R || R.klaar || R.bezig) return;
    if (R.reden && R.reden.verplicht) return;
    if (R.rol && R.rol.actie !== id) R.rol = null;
    R.reden = null;
    var w = R.w, verwacht = R.stappen[R.i], fase = S.ronde.fase;
    var p = actiefProbleem();
    // rolfouten en afleiders (feedbackzinnen uit OG-02 v1.3)
    if (id === "touwZelf") return gevolg("Het touw doet de touwbediener (tweede medewerker). Dat is nooit een student.", p || huidigeGroep());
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
      return zegt("ok", [{ label: "Goed", tekst: id === "liggendNee" ? "Bij ons start je de G1 nooit liggend. Je start altijd hangend in de gantry." : "Niet tillen terwijl hij balanceert. Eerst dempen." }]);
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
      return gevolg("Na het dempen wacht je niet" + knopNaam("A9") + ": meteen de klaarstand.", "opstartwacht");
    }
    if (id === "wacht" && w.geenTik) {
      return zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Je wacht nog langer. Je hoort nog steeds geen tikken." }, stapHoger("geenTik")]);
    }
    if (R.gedaan[id]) return zegt("vraag", [{ label: "Info", tekst: "Dat heb je al gedaan." }]);
    if (p) {
      var t = p === "geenTweede" ? "De begeleider steekt een hand op: «Zonder tweede medewerker beweegt de G1 vandaag niet.»" :
        p === "geenTik" ? "De begeleider steekt een hand op: «Hoorde je de enkels tikken?»" :
        p === "accuLeeg" ? "De begeleider steekt een hand op: «Kijk eens naar de ledjes van de accu.»" : "Je medestudent wacht nog op antwoord.";
      return gevolg(t, p, { bubbel: p === "liggend" || p === "tillen" ? "Nou?" : "Wacht!", wie: p === "liggend" || p === "tillen" ? "helper" : "beg" });
    }
    if (id !== verwacht) return teVroeg(id, verwacht);
    // juiste stap; bij A1, A2, A10, A12, B3 en B4 eerst de rolkeuze
    if (ROL[id] && !(R.rol && R.rol.ok)) {
      R.rol = { actie: id, ok: false };
      zegt("vraag", [{ label: "Rol", tekst: ROL[id] === "touw" ? "Wie doet het touw en de handlier? Kies een persoon." : "Wie geeft het teken bij de zone? Kies een persoon." }]);
      tekenPaneel("rol-student");
      return;
    }
    R.rol = null;
    stapGoed(id);
  }
  function stapGoed(id) {
    var R = S.R;
    R.gedaan[id] = true; R.i++;
    if (R.ladder.key === groep(id) && groep(R.stappen[R.i]) !== groep(id)) R.ladder = { key: null, level: -1 };
    if (R.ladder.key === "rolTouw" || R.ladder.key === "rolBegeleider") R.ladder = { key: null, level: -1 };
    voerUit(id);
    plaatsReden(id);
  }

  /* ---------- rolkeuze ---------- */
  function kiesRol(rol) {
    var R = S.R; if (!R || !R.rol || R.klaar || R.bezig) return;
    var id = R.rol.actie, goed = ROL[id];
    if (rol === goed) { R.rol.ok = true; return doeActie(id); }
    var tekst, key;
    if (goed === "touw") {
      key = "rolTouw";
      tekst = rol === "student" ? "Het touw doet de touwbediener (tweede medewerker). Dat is nooit een student." :
        "De begeleider geeft de tekens. Het touw doet de touwbediener (tweede medewerker).";
    } else {
      key = "rolBegeleider";
      tekst = rol === "student" ? "Het teken geeft de begeleider. Jij bent de student-bediener en doet de afstandsbediening." :
        "Het teken geeft de begeleider. De touwbediener doet het touw.";
    }
    gevolg(tekst, key, { bubbel: rol === "student" ? "Nee, wacht!" : "Wacht!", wie: "beg" });
    tekenPaneel("rol-" + goed);
  }

  /* ---------- reden kiezen (niveau 4 verplicht, niveau 1-3 optioneel) ---------- */
  function plaatsReden(id) {
    var R = S.R, k = redenNa(id);
    if (!k || R.klaar) return;
    if (S.ronde.reden) R.reden = { k: k, verplicht: true };
    else R.optReden.push(k);
    tekenPaneel(R.reden ? "reden-0" : null);
  }
  function antwoordReden(ix) {
    var R = S.R; if (!R || !R.reden || R.klaar || R.bezig) return;
    var rd = REDENEN[R.reden.k], o = rd.opties[ix]; if (!o) return;
    var verplicht = R.reden.verplicht;
    if (o.goed) {
      R.redenGoed[R.reden.k] = true; R.reden = null;
      zegt("ok", [{ label: "Goed", tekst: "Reden: " + o.t }]);
      if (R.eind) { var u = R.eind; R.eind = null; return klaarMet(u); }
      return tekenPaneel("obj-gantry");
    }
    if (verplicht) foutGemaakt();
    zegt("fout", [{ label: "Antwoord", tekst: "Dat is nog niet de reden." }, stapHoger(rd.ladder)]);
    tekenPaneel("reden-0");
  }
  function afronden(uitkomst, laatsteStap) {
    var R = S.R, k = redenNa(laatsteStap);
    if (k && S.ronde.reden) { R.eind = uitkomst; R.reden = { k: k, verplicht: true }; zegt("ok", [{ label: "Bijna klaar", tekst: "Alles staat goed. Nog één vraag: kies de reden." }]); return tekenPaneel("reden-0"); }
    if (k) R.optReden.push(k);
    klaarMet(uitkomst);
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
      else if (id === "dempen" && !R.gedaan.wacht) { t = "Nog te vroeg om te dempen. Eerst wachten tot de enkels tikken."; wieb = true; }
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
    var R = S.R, r = S.ronde, v = vgVan();
    R.klaar = true; R.uitkomst = uitkomst; R.optReden = [];
    var voorN2 = niveauOpen(2), voorN3 = niveauOpen(3), voorN4 = niveauOpen(4), voorKlaar = criterium().klaar;
    R.kreegBadge = !R.fout;
    if (!R.fout) { S.gehaald[r.id] = uitkomst; v.foutloos[r.id] = true; }
    var rt = r.route;
    R.reeksTekst = "";
    if (rt && teltVoorReeks(r)) {
      if (!R.fout) v.reeks[rt.deel] = Math.min(2, v.reeks[rt.deel] + 1);
      R.reeksTekst = "Deel " + rt.deel + " · Foutloos: " + v.reeks[rt.deel] + " van 2";
    } else if (rt) R.reeksTekst = "Deze ronde telt niet mee voor je niveau.";
    else R.reeksTekst = R.fout ? "Doe deze situatie nog een keer, zonder fouten." : "Foutloos: deze situatie is klaar.";
    syncReeks();
    schrijfOpslag();
    if (!voorN2 && niveauOpen(2)) S.nieuwNiveau = 2;
    else if (!voorN3 && niveauOpen(3)) S.nieuwNiveau = 3;
    else if (!voorN4 && niveauOpen(4)) S.nieuwNiveau = 4;
    S.nieuwKlaar = !voorKlaar && criterium().klaar;
    S.gekozenObj = null;
    updateTeller(); tekenWereld(); tekenPaneel();
    ["btn-tip", "btn-stop"].forEach(function (id) { var b = document.getElementById(id); if (b) b.disabled = true; });
  }

  function stopBesluit() {
    var R = S.R; if (!R || R.klaar || R.bezig) return;
    var p = actiefProbleem() || (S.ronde.probleem === "geenTweede" ? "geenTweede" : null);
    if (p && STOP_GOED[p]) {
      GANTRY.bubbel("beg", "Goed gezien!", 0); speel(R.fout ? "goed" : "klaar");
      zegt("ok", [{ label: "Goed gezien", tekst: STOP_GOED[p] }, { label: "Begeleider", tekst: "Ik haal de docent." }]);
      return klaarMet(BADGE.stop);
    }
    if (STOP_GOED[S.ronde.probleem]) return zegt("vraag", [{ label: "Vraag", tekst: "Wat heb je gezien of gehoord dat niet klopt? Kijk en luister eerst goed." }]);
    zegt("vraag", [{ label: "Vraag", tekst: "Is er iets mis? Kijk nog eens goed rond. Klopt alles? Dan ga je verder." }]);
  }

  function bezig(aan) { S.R.bezig = aan; tekenPaneel(); }

  /* Slotmelding van een ronde: bij fouten nooit «alles goed» (v0.6 punt 3). */
  function slotCoach(feit, bubbel, woordId) {
    var R = S.R, w = eersteWoord(woordId);
    if (R.fout) { zegt("vraag", [{ label: "Klaar", tekst: feit + " " + FOUT_ZIN }], w); GANTRY.bubbel("beg", "Nog een keer!", 0); return; }
    zegt("ok", [{ label: "Gelukt", tekst: feit + " " + GOED_ZIN }], w);
    GANTRY.bubbel("beg", bubbel, 0); GANTRY.duim(); speel("klaar");
  }

  function voerUit(id) {
    var R = S.R, w = R.w, r = S.ronde;
    var ok = function (t, woordId, klank) { zegt("ok", [{ label: "Gedaan", tekst: t }], eersteWoord(woordId)); if (klank !== false) speel(klank || "goed"); };
    var van;
    switch (id) {
      case "vooraf":
        w.checked = true; GANTRY.puls();
        ok("Wielen op de rem. Zone: frame plus 2 m. Accu (minstens 20 %) en afstandsbediening vol. Tweede medewerker: " + (w.touwbed === "weg" ? "niet aanwezig." : "aanwezig."));
        if (r.probleem === "liggend") {
          R.vraag = true; bezig(true);
          later(function () {
            w.helper = true; syncScene(); GANTRY.bubbel("helper", "Liggend gaat sneller!", 2200);
            zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Een medestudent zegt: «Zullen we hem liggend opstarten? Dat gaat sneller.»" }]);
            bezig(false);
          }, 700);
        }
        break;
      case "touwVast": w.haak = "vast"; w.spanning = false; GANTRY.bubbel("touw", "Vaste knoop!", 1500); syncScene(); ok("Het touw zit door de twee ogen, met een vaste knoop, aan de haak. De klep is dicht.", null, "haak"); break;
      case "omhoog":
        van = sceneStaat(); w.hangt = true; w.spanning = true; bezig(true);
        GANTRY.beweeg(van, sceneStaat(), 1200, function () { syncScene(); bezig(false); });
        ok("De touwbediener draait de handlier. De G1 hangt helemaal vrij: de voeten raken de grond niet."); break;
      case "accuErin": w.accu = "robot"; syncScene(); GANTRY.geluid("klik!", "kop", 1500); ok("Klik! De docent schuift de accu van opzij in de romp. De klemmen zitten vast.", null, "accu"); break;
      case "hangen":
        van = sceneStaat(); w.frame = "slap"; GANTRY.beweeg(van, sceneStaat(), 500, syncScene);
        ok("Armen en benen hangen rustig. Niets zit in de knoop."); break;
      case "accuAan":
        w.accuAan = true;
        if (r.probleem === "accuLeeg") w.accuLeeg = true;
        syncScene();
        ok("Je drukt kort op de accuknop en houdt hem daarna langer dan 2 seconden ingedrukt. De accu staat aan.");
        break;
      case "remoteAan": w.remote = true; syncScene(); GANTRY.geluid("piep", "remote", 1500); ok("De afstandsbediening piept. Het DL-lampje (het lampje rechts) brandt: verbonden.", null, "piep"); break;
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
            ok("Na ongeveer 1 minuut hoor je de enkels één keer tikken. De G1 is opgestart.");
          }
          tekenWereld(); bezig(false);
        }, 1600);
        break;
      case "dempen":
        if (r.fase === "A") { w.gedempt = true; ok("Kort gedempt" + knopNaam("A8") + ". Doe nu direct de volgende stap" + knopNaam("A9") + ".", "dempen"); }
        else {
          van = sceneStaat(); w.gedempt = true; w.frame = "slap"; GANTRY.beweeg(van, sceneStaat(), 500, syncScene);
          ok("Kort gedempt" + knopNaam("B5") + ". De motoren zijn slap. Het touw houdt de G1 vast.", "dempen");
        }
        break;
      case "klaar":
        ok("De G1 gaat in de klaarstand. Hij hangt nog.", r.stappen === A_KORT ? null : "klaar");
        van = sceneStaat(); w.frame = "klaar"; w.gedempt = false; w.klaarstand = true; bezig(true);
        GANTRY.beweeg(van, sceneStaat(), 900, function () {
          syncScene(); bezig(false);
          if (r.stappen === A_KORT) {
            slotCoach("De G1 hangt in de klaarstand.", "Goed gedaan!", "klaar");
            klaarMet(BADGE.A);
          }
        });
        break;
      case "zakken":
        van = sceneStaat(); w.hangt = false; bezig(true);
        GANTRY.beweeg(van, sceneStaat(), 1400, function () { syncScene(); bezig(false); });
        GANTRY.bubbel("beg", "Zakken!", 1400);
        ok("De begeleider zegt: «Zakken». De touwbediener laat het touw langzaam zakken. De voeten staan op de grond."); break;
      case "stappen": w.stapt = true; syncScene(); ok("Bewegingsmodus: de G1 stapt op de plaats. Hij staat stabiel."); break;
      case "vrij": GANTRY.bubbel("beg", "Vrij!", 2000); GANTRY.duim(); ok("De G1 staat stabiel. De begeleider zegt: «Vrij»."); break;
      case "haakLos":
        w.haak = "los"; w.spanning = false; w.touwbed = "uit"; syncScene(); speel("haak");
        slotCoach("De haak is los. De touwbediener staat buiten de zone.", "Goed gedaan!");
        return afronden(BADGE.A, "haakLos");
      case "terug":
        van = sceneStaat(); van.stap = true; w.dx = 0; bezig(true);
        GANTRY.stappen(false);
        GANTRY.beweeg(van, sceneStaat(), 1400, function () { syncScene(); bezig(false); });
        ok("De G1 loopt rustig terug, tot onder de haak."); break;
      case "stickLos":
        w.stapt = false; w.frame = "klaar"; syncScene(); ok("Je laat de stick los. De G1 staat stil, maar houdt zelf zijn balans.", "stickLos");
        if (r.probleem === "tillen") {
          R.vraag = true; bezig(true);
          later(function () {
            w.helper = true; syncScene(); GANTRY.bubbel("helper", "Zal ik tillen?", 2200);
            zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Een medestudent zegt: «Zal ik zijn voeten optillen? Dan hangt hij sneller.»" }]);
            bezig(false);
          }, 700);
        }
        break;
      case "aanhakenVraag": w.touwbed = "in"; syncScene(); GANTRY.bubbel("beg", "Aanhaken!", 1800); ok("De begeleider zegt: «Aanhaken». De touwbediener komt bij de handlier."); break;
      case "haakVast": w.haak = "vast"; w.spanning = false; syncScene(); ok("De haak zit vast aan het touw door de twee ogen. De klep is dicht.", null, "haak"); break;
      case "spanning": w.spanning = true; w.vastGezegd = true; syncScene(); GANTRY.bubbel("touw", "Vast!", 1800); ok("Het touw staat op spanning, zonder de G1 op te tillen. De touwbediener zegt: «Vast»."); break;
      case "accuUit": w.accuAan = false; syncScene(); ok("De accu is uit. De G1 hangt gedempt in het touw."); break;
      case "beginhouding": van = sceneStaat(); w.frame = "slap"; GANTRY.beweeg(van, sceneStaat(), 400, syncScene); ok("Armen en voeten staan in de beginhouding. Je lette op je vingers."); break;
      case "accuEruit":
        w.accu = "lader"; syncScene(); speel("accu");
        slotCoach("De accu ligt op de laadplek. Laden doe je buiten de robot.", "Dank je!");
        return klaarMet(BADGE.B);
    }
    tekenWereld();
    if (!R.bezig && !R.klaar) tekenPaneel("act-" + id);
  }

  function focusEerste() {
    var f = document.querySelector("#hoofd button:not([disabled]):not([aria-disabled='true'])");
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
    rol: function (k) { kiesRol(k); },
    reden: function (i) { antwoordReden(i); },
    optieReden: function (k) { var R = S.R; if (!R) return; R.optReden = R.optReden.filter(function (x) { return x !== k; }); R.reden = { k: k, verplicht: false }; tekenPaneel("reden-0"); },
    eind: function () { S.scherm = "eind"; render(); },
    tagCheck: function (o) { return GANTRY.tagCheck(o); },
    teksten: function () { return { ladder: JSON.parse(JSON.stringify(LADDER)), woorden: WOORDEN, wachtzin: WACHTZIN, stappen: STAPPEN_N, reden: REDEN_N, rondes: RONDES.map(function (r) { return { id: r.id, doel: r.doel, kaart: kaartDoel(r) }; }) }; },
    criterium: function () { return criterium(); },
    kiesMbo: function (n) { kiesMbo(n); },
    acties: function (o) { return actiesVan(o).map(actieLabel); },
    state: function () {
      var R = S.R;
      return { scherm: S.scherm, ronde: S.ronde && S.ronde.id, verwacht: R ? R.stappen[R.i] : null, stappen: R ? R.stappen.slice() : [],
        klaar: R ? R.klaar : false, uitkomst: R ? R.uitkomst : null, bezig: R ? R.bezig : false, ladder: R ? R.ladder : null,
        wereld: R ? JSON.parse(JSON.stringify(R.w)) : null, gehaald: JSON.parse(JSON.stringify(S.gehaald)), opslagOk: opslagOk,
        coach: (document.getElementById("coach") || {}).innerText || "", probleem: S.ronde && S.ronde.probleem || null,
        actief: R ? actiefProbleem() : null, open2: niveauOpen(2), open3: niveauOpen(3), open4: niveauOpen(4),
        rol: R && R.rol ? R.rol.actie : null, reden: R && R.reden ? R.reden.k : null, optReden: R ? R.optReden.slice() : [], fout: R ? R.fout : false, kreegBadge: R ? !!R.kreegBadge : false,
        reeks: JSON.parse(JSON.stringify(S.reeks)), foutloos: JSON.parse(JSON.stringify(S.foutloos)), nieuwKlaar: S.nieuwKlaar, migreerd: S.migreerd, kriterium: criterium(),
        mbo: S.mbo, mboVast: S.mboVast, erfenis: S.erfenis, woorden: JSON.parse(JSON.stringify(S.woorden)), voortgang: JSON.parse(JSON.stringify(S.voortgang)), frame: window.GANTRY ? GANTRY.frame() : null, geluid: { aan: GL.aan, gebruiker: GL.gebruiker, kapot: GL.kapot, gespeeld: GL.gespeeld.slice(), pogingen: GL.pogingen } };
    }
  };

  render();
})();
