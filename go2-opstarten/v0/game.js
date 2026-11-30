/* OG-01 · Go2 veilig opstarten en afsluiten (concept v0)
   Aanvraag (leidend voor stappen en studentwoorden):
     /workspace/Huishoudrobot/onderwijs/aanvragen-oefengames/OG-01_Go2-veilig-opstarten-en-afsluiten_v1.0.md
   Unitree-feiten (alleen in dit commentaar, niet in de studenttekst):
     /workspace/Oefengames-HTML/bronnen/go2-opstarten-kennisbank.md
   Besluit 30-11-2026 (review Onderwijskundige): OG-01 is leidend voor de didactische
   formulering. Waar OG-01 afwijkt van de Kennisbank, volgt de game OG-01; de
   afwijking staat hieronder zodat Erik die kan zien.
   Afwijkingen OG-01 vs Kennisbank (UM V4.3):
   - Naam in studenttekst: «Go2» (OG-01), niet «Go2 EDU» (Kennisbank).
   - A4: OG-01 «plat op de vloer, buik plat, poten ingetrokken, daarna accu tot de klik».
     Kennisbank: eerst accu op vlakke ondergrond (blz. 7), daarna liggende houding (blz. 8);
     aan/uit-knop omhoog.
   - A6: OG-01 «kop continu groen» en «romp recht staat». Kennisbank: «kop-led»,
     «lichaam evenwijdig aan de grond»; zelf opstaan is een afleiding.
   - A7: OG-01 alleen afstandsbediening. Kennisbank: app of remote, niet tegelijk
     (UM V4.3 blz. 9–11 en 14).
   - Paginanummers in de aanvraag/hal-advies (o.a. blz. 4, 9–10, 17) wijken af van
     V4.3 (omgeving blz. 2, accu 7, houding/aanzetten 8, afsluiten 13 en 15).
   - 20 % accu, zone rood, «Vrij», rollen/STOP-afspraak, overdracht in 4 zinnen:
     schoolregels (M1-06 / PT), geen Unitree-feit.
   - liggen → dempen → uit (B3–B5): afleiding Kennisbank uit blz. 13 en 15.
   - Student dempt, begeleider doet de noodstop: schoolregel Erik 14-11, niet van Unitree.
   Knopnamen: niet in dit bestand; settings.js blijft leeg tot ná M1-06 §5a.
*/
window.GAME = {
  id: "OG-01",
  version: "v0",
  title: "Oefening: Go2 veilig opstarten en afsluiten",
  intro: "Zet de stappen voor voorbereiden, opstarten en afsluiten van de Go2 in de juiste volgorde. De Go2 staat op de grond.",
  leerdoelId: "M1 · PT-03 Opstarten en afsluiten Go2 (M1-04 v1.7) · leskaart M1-LK01 v1.6 en LK02 · C1, C2, C7",
  leerdoel: "Na de oefening kun je de Go2 in de goede volgorde voorbereiden, opstarten en afsluiten, en weet je bij elke stap waarom.",
  fase: "Fase 3 — controleren, verklaren en herstellen zonder AI (veiligheidsprocedure; hints zijn vaste tekst)",
  /* bron/extra alleen voor teamdocumentatie, niet tonen (toonBron blijft uit) */
  bron: "",
  extra: "",
  toonBron: false,
  schoolregel: "In de normale afsluitprocedure doe jij de demping zelf. De noodstop is alleen voor de begeleider.",
  slaagTekst: "Klaar voor de echte Go2? Vraag je docent. De docent zegt of je mag beginnen.",
  canvasPlek: "Jaar 1 · Module 1 Behendigheidstraining Unitree, pakket M1 v1.5. Pagina «Oefenen in 2D · Go2 veilig opstarten en afsluiten», na Masterclass 1, vóór Leskaart 01.",
  firstQuestion: "Wat check je eerst, nog voordat de Go2 aangaat: de zone, de rollen en de accu?",
  hints: [
    "Denk aan de volgorde: eerst voorbereiden, dan opstarten, dan afsluiten. Eerst kijken (zone, rollen, accu), dan pas aanzetten.",
    "Wacht tot de kop continu groen is (ongeveer 2 minuten) voordat je ontgrendelt. Ontgrendel pas bij «Vrij» van de begeleider.",
    "Bij afsluiten: eerst laten liggen, dan dempen, dan pas de accu uitzetten. Demping in de normale procedure doe jij zelf. De noodstop is voor de begeleider."
  ],
  delen: [
    {
      id: "A",
      titel: "Deel A · Voorbereiden en opstarten",
      uitleg: "Zet de acht stappen voor voorbereiden en opstarten in de juiste volgorde.",
      slaagAantal: 2,
      firstQuestion: "Wat check je eerst, nog voordat de Go2 aangaat?",
      hints: [
        "Eerst kijken, dan starten: zone, rollen en accu komen vóór aanzetten.",
        "De Go2 ligt plat op de vloer, buik plat, poten ingetrokken. Wacht tot de kop continu groen is.",
        "Zet de afstandsbediening aan en laat zien dat die verbonden is. Ontgrendel pas als de begeleider «Vrij» zegt."
      ],
      stappen: [
        { id: "A1", label: "Zone en vloer checken: rood 2 m vrij, vloer vlak en droog, geen kabels of tassen" },
        { id: "A2", label: "Rollen en STOP-afspraak: de begeleider staat naast je met de Unitree-afstandsbediening" },
        { id: "A3", label: "Robot en accu checken: niets kapot, accu minstens 20 % (schoolregel)" },
        { id: "A4", label: "Go2 plat op de vloer: buik plat, poten ingetrokken. Accu van opzij erin tot de klik" },
        { id: "A5", label: "Accu aanzetten" },
        { id: "A6", label: "Wachten (ca. 2 minuten) tot de kop continu groen is en de romp recht staat" },
        { id: "A7", label: "Afstandsbediening aan; lampjes laten zien: verbonden" },
        { id: "A8", label: "Startstatus checken (accu, kop groen). Pas op \"Vrij\" van de begeleider ontgrendelen" }
      ],
      foutVoorkeur: ["A5", "A8"],
      fouten: [
        { gekozen: "A5", alsIndexKleinerDan: 3, feedback: "Eerst kijken, dan starten. Check eerst de zone, de rollen en de accu." },
        { gekozen: "A8", alsIndexKleinerDan: 6, feedback: "Wacht tot de kop continu groen is. Dat duurt ongeveer 2 minuten." }
      ],
      afleiders: [
        { id: "d1", label: "Zet de Go2 hangend of opgetild aan." }
      ]
    },
    {
      id: "B",
      titel: "Deel B · Afsluiten en overdragen",
      uitleg: "Zet de zes stappen voor afsluiten en overdragen in de juiste volgorde.",
      slaagAantal: 2,
      firstQuestion: "Wat doe je eerst als je wilt afsluiten: stilzetten, laten liggen, of al uitzetten?",
      hints: [
        "Eerst de Go2 stilzetten. Zet hem niet uit terwijl hij nog staat.",
        "Laat de Go2 eerst liggen. Daarna pas dempen.",
        "Na liggen komt dempen, en pas daarna de accu uitzetten. Daarna poten in de beginhouding en overdragen."
      ],
      stappen: [
        { id: "B1", label: "Go2 stil laten staan: stick los" },
        { id: "B2", label: "Houding vast zetten" },
        { id: "B3", label: "Go2 laten liggen" },
        { id: "B4", label: "Dempen: de motoren worden slap" },
        { id: "B5", label: "Accu uitzetten" },
        { id: "B6", label: "Poten in de beginhouding; overdragen in 4 zinnen (robot en taak, resultaat, afwijking, status nu)" }
      ],
      foutVoorkeur: ["B4", "B5"],
      fouten: [
        { gekozen: "B5", alsIndexKleinerDan: 4, feedback: "Zet de Go2 alleen uit als hij gedempt is. Anders valt hij hard." },
        { gekozen: "B4", alsIndexKleinerDan: 3, feedback: "Laat de Go2 eerst liggen. Dan pas dempen." }
      ],
      afleiders: [
        { id: "d5", label: "Zet de Go2 uit terwijl hij nog staat." },
        { id: "d6", label: "Zet de Go2 uit zonder demping of zonder te liggen." }
      ]
    }
  ],
  situaties: [
    {
      id: "sit-rood",
      voor: "A",
      vraag: "Er staat een tas in de rode zone (2 m). Wat doe je?",
      juist: "stop",
      goed: "Rood moet leeg zijn: 2 m vrij. Niet starten. Roep de docent.",
      opties: [
        { id: "door", label: "Doorgaan en toch starten.", feedback: "Rood moet leeg zijn: 2 m vrij. Niet starten. Roep de docent." },
        { id: "stop", label: "Niet starten en de docent roepen." }
      ]
    },
    {
      id: "sit-accu",
      voor: "A",
      vraag: "De accu van de Go2 staat onder 20 %. Wat doe je?",
      juist: "stop",
      goed: "Onder 20 % start je niet. Meld het aan de docent. Dit is een schoolregel.",
      opties: [
        { id: "door", label: "Toch starten, het is maar een korte ronde.", feedback: "Onder 20 % start je niet. Meld het aan de docent. Dit is een schoolregel." },
        { id: "stop", label: "Niet starten en het aan de docent melden." }
      ]
    },
    {
      id: "sit-vrij",
      voor: "B",
      vraag: "De kop is groen. Je wilt ontgrendelen, maar de begeleider heeft nog geen «Vrij» gezegd. Wat doe je?",
      juist: "wacht",
      goed: "Je wacht altijd op 'Vrij' van de begeleider.",
      opties: [
        { id: "door", label: "Toch ontgrendelen.", feedback: "Je wacht altijd op 'Vrij' van de begeleider." },
        { id: "wacht", label: "Wachten tot de begeleider «Vrij» zegt." }
      ]
    },
    {
      id: "sit-tillen",
      voor: "B",
      vraag: "De Go2 staat aan. Iemand wil hem optillen en verplaatsen. Wat doe je?",
      juist: "stop",
      goed: "Nooit optillen als hij aan staat. Eerst afsluiten.",
      opties: [
        { id: "door", label: "Toch optillen, even naar een andere plek.", feedback: "Nooit optillen als hij aan staat. Eerst afsluiten." },
        { id: "stop", label: "Niet optillen. Eerst afsluiten." }
      ]
    },
    {
      id: "sit-rennen",
      voor: "B",
      vraag: "Je wilt Keep Walking of rennen kiezen. Wat doe je?",
      juist: "lopen",
      goed: "Alleen gewoon lopen. Geen rennen en geen trucs. Dat staat op de robotkaart.",
      opties: [
        { id: "rennen", label: "Keep Walking of rennen kiezen.", feedback: "Alleen gewoon lopen. Geen rennen en geen trucs. Dat staat op de robotkaart." },
        { id: "lopen", label: "Alleen gewoon lopen." }
      ]
    }
  ],
  redenen: [
    {
      id: "r-groen",
      vraag: "Waarom wacht je op continu groen?",
      juist: "klaar",
      goed: "Dan is de Go2 klaar met opstarten.",
      opties: [
        { id: "snel", label: "Dan mag je sneller gaan lopen.", feedback: "Continu groen betekent niet dat je moet rennen." },
        { id: "klaar", label: "Dan is de Go2 klaar met opstarten." },
        { id: "leeg", label: "Dan is de accu bijna leeg.", feedback: "Continu groen gaat over opstarten, niet over een lege accu." }
      ]
    },
    {
      id: "r-dempen",
      vraag: "Waarom eerst dempen?",
      juist: "val",
      goed: "Dan valt hij niet hard als je uitzet.",
      opties: [
        { id: "snel", label: "Dan start hij de volgende keer sneller.", feedback: "Dempen is nodig voor veilig uitzetten, niet voor sneller starten." },
        { id: "val", label: "Dan valt hij niet hard als je uitzet." },
        { id: "remote", label: "Dan gaat de afstandsbediening vanzelf uit.", feedback: "Dempen gaat over de motoren, niet over de afstandsbediening." }
      ]
    },
    {
      id: "r-zone",
      vraag: "Waarom 2 m vrij?",
      juist: "ruimte",
      goed: "Dan raakt de robot niemand als hij een onverwachte stap zet.",
      opties: [
        { id: "foto", label: "Dan staan studenten mooier op de foto.", feedback: "De vrije ruimte is er voor veiligheid, niet voor foto's." },
        { id: "ruimte", label: "Dan raakt de robot niemand als hij een onverwachte stap zet." },
        { id: "wifi", label: "Dan is het wifisignaal sterker.", feedback: "De 2 m is een veiligheidszone, geen wifiregel." }
      ]
    }
  ]
};
