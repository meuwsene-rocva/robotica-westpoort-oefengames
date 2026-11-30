/* OG-01 v1.1 · Go2 veilig opstarten en afsluiten (concept v0.1)
   Aanvraag (leidend voor stappen en studentwoorden):
     /workspace/Huishoudrobot/onderwijs/aanvragen-oefengames/OG-01_Go2-veilig-opstarten-en-afsluiten_v1.1.md
   Review: REVIEW_OG-01_v0_concept.md
   Hoofdbron Unitree-feiten (alleen dit commentaar, niet in de studenttekst):
     /workspace/Unitree-Kennisbank/Go2-opstarten-afsluiten-volgorde.md
     Go2 User Manual V4.3 (UM43), Handheld Remote V1.0 (RC10), Go2 FAQ.
     Lampentabel: UM43 blz. 4 (niet blz. 8; V1.0 blz. 6). Hal-advies v0.9 A3 is tweede bron.
   Naam: leerlingtekst «Go2»; in bronnen/metadata «Go2 EDU» (onze robot).
   A4 «eerst liggen, dan accu»: besluit Erik 30-11-2026 21:28 (UM43 noemt eerst accu blz. 7, dan houding blz. 8).
   B1 «laat de sticks los»: eigen didactische formulering (veilig). Handleiding: «rocker terug naar het midden» (RC10 blz. 5).
   B6 «Afstandsbediening uit. Je hoort 3 piepen»: RC10 blz. 3 (off). Oude B6 = B7.
   Volgorde liggen → dempen → uit: eigen afleiding van de Kennisbank uit UM43 blz. 13, veilig.
   «Eerst de robot aan, dan de afstandsbediening»: schoolkeuze (officiële volgorde niet gevonden).
   «Eén bediening tegelijk, in deze les de afstandsbediening»: schoolregel; UM43 blz. 14 zegt het voor de companion remote.
   20 % accu, «Vrij», rollen/STOP, overdracht: schoolregels (M1-06 / PT / Erik).
   Knopnamen: niet in dit bestand; settings.js blijft leeg tot ná M1-06 §5a (wo 2-12-2026).
*/
window.GAME = {
  id: "OG-01",
  version: "v0.1",
  title: "Oefening: Go2 veilig opstarten en afsluiten",
  intro: "Zet de stappen voor voorbereiden, opstarten en afsluiten van de Go2 in de juiste volgorde. De Go2 staat op de grond.",
  leerdoelId: "M1 · PT-03 Opstarten en afsluiten Go2 (M1-04 v1.7) · leskaart M1-LK01 v1.6 en LK02 · C1, C2, C7",
  leerdoel: "Na de oefening kun je de Go2 in de goede volgorde voorbereiden, opstarten en afsluiten, en weet je bij elke stap waarom.",
  fase: "Fase 3 — controleren, verklaren en herstellen zonder AI (veiligheidsprocedure; hints zijn vaste tekst)",
  startTekstStudent: "Je oefent zelf, zonder AI. Je krijgt geen cijfer. Je mag fouten maken.",
  bron: "",
  extra: "",
  toonBron: false,
  schoolregel: "In de normale afsluitprocedure doe jij de demping zelf. De noodstop is alleen voor de begeleider.",
  slaagTekst: "Klaar voor de echte Go2? Vraag je docent. De docent zegt of je mag beginnen.",
  canvasPlek: "Jaar 1 · Module 1 Behendigheidstraining Unitree, pakket M1 v1.5. Pagina «Oefenen in 2D · Go2 veilig opstarten en afsluiten», na Masterclass 1, vóór Leskaart 01.",
  firstQuestion: "Wat check je eerst, nog voordat de Go2 aangaat: de zone, de rollen en de accu?",
  hints: [
    "Denk aan de volgorde: eerst voorbereiden, dan opstarten, dan afsluiten. Eerst kijken (zone, rollen, accu), dan pas aanzetten.",
    "Wacht tot de kop continu groen is (ongeveer 2 minuten) voordat je ontgrendelt. Bij blauw knipperen: niet aanraken. Bij rood knipperen: stop en roep de docent. Ontgrendel pas bij «Vrij» van de begeleider.",
    "Bij afsluiten: eerst laten liggen, dan dempen, dan pas de accu uitzetten. Daarna de afstandsbediening uit. Demping in de normale procedure doe jij zelf. De noodstop is voor de begeleider."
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
        "De Go2 ligt plat op de vloer, buik plat, poten ingetrokken. Wacht tot de kop continu groen is. Blauw knipperen: niet aanraken. Rood knipperen: stop en roep de docent.",
        "Zet de afstandsbediening aan en laat zien dat die verbonden is. Gebruik één bediening tegelijk. Ontgrendel pas als de begeleider «Vrij» zegt."
      ],
      stappen: [
        { id: "A1", label: "Zone en vloer checken: rood 2 m vrij, vloer vlak en droog, geen kabels of tassen. Niet te koud of te warm (5–35 °C)" },
        { id: "A2", label: "Rollen en STOP-afspraak: de begeleider staat naast je met de Unitree-afstandsbediening" },
        { id: "A3", label: "Robot en accu checken: niets kapot, accu minstens 20 %" },
        { id: "A4", label: "Go2 plat op de vloer: buik plat, poten ingetrokken. Accu van opzij erin tot de klik" },
        { id: "A5", label: "Accu aanzetten" },
        { id: "A6", label: "Wachten (ca. 2 minuten) tot de kop continu groen is en de romp recht staat. Blauw knipperen: niet aanraken. Rood knipperen: stop en roep de docent" },
        { id: "A7", label: "Afstandsbediening aan. Lampjes laten zien: verbonden" },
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
      uitleg: "Zet de zeven stappen voor afsluiten en overdragen in de juiste volgorde.",
      slaagAantal: 2,
      firstQuestion: "Wat doe je eerst als je wilt afsluiten: stilzetten, laten liggen, of al uitzetten?",
      hints: [
        "Eerst de Go2 stilzetten. Laat de sticks los. Zet hem niet uit terwijl hij nog staat.",
        "Laat de Go2 eerst liggen. Daarna pas dempen.",
        "Na liggen komt dempen, en pas daarna de accu uitzetten. Daarna de afstandsbediening uit (je hoort 3 piepen). Daarna poten in de beginhouding en overdragen."
      ],
      stappen: [
        /* B1: eigen didactische formulering (veilig). Handleiding: rocker terug naar het midden (RC10 blz. 5). */
        { id: "B1", label: "Go2 stil laten staan: laat de sticks los" },
        { id: "B2", label: "Houding vast zetten" },
        { id: "B3", label: "Go2 laten liggen" },
        { id: "B4", label: "Dempen: de motoren worden slap" },
        { id: "B5", label: "Accu uitzetten" },
        { id: "B6", label: "Afstandsbediening uit. Je hoort 3 piepen" },
        { id: "B7", label: "Poten in de beginhouding. Overdragen in 4 zinnen: robot en taak, resultaat, afwijking, status nu" }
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
      id: "sit-hangend",
      voor: "A",
      vraag: "Je wilt de Go2 hangend of opgetild aanzetten. Wat doe je?",
      juist: "vloer",
      goed: "De Go2 start je altijd op de vloer. Nooit hangend of opgetild.",
      opties: [
        { id: "door", label: "Toch hangend of opgetild aanzetten.", feedback: "De Go2 start je altijd op de vloer. Nooit hangend of opgetild." },
        { id: "vloer", label: "Eerst op de vloer zetten, dan pas aanzetten." }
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
      id: "sit-blauw",
      voor: "A",
      vraag: "De kop van de Go2 knippert blauw. Wat doe je?",
      juist: "wacht",
      goed: "Blauw knipperen: de Go2 stelt zich af. Niet aanraken en niet verplaatsen.",
      opties: [
        { id: "door", label: "De Go2 even verplaatsen of aanraken.", feedback: "Blauw knipperen: de Go2 stelt zich af. Niet aanraken en niet verplaatsen." },
        { id: "wacht", label: "Niet aanraken en niet verplaatsen." }
      ]
    },
    {
      id: "sit-rood-knipper",
      voor: "A",
      vraag: "De kop van de Go2 knippert rood. Wat doe je?",
      juist: "stop",
      goed: "Rood knipperen is een fout. Niet doorgaan. Roep de docent.",
      opties: [
        { id: "door", label: "Toch doorgaan met opstarten.", feedback: "Rood knipperen is een fout. Niet doorgaan. Roep de docent." },
        { id: "stop", label: "Stoppen en de docent roepen." }
      ]
    },
    {
      id: "sit-bediening",
      voor: "A",
      vraag: "Je wilt de Go App en de afstandsbediening tegelijk gebruiken. Wat doe je?",
      juist: "een",
      goed: "Gebruik één bediening tegelijk. In deze les is dat de afstandsbediening.",
      opties: [
        { id: "door", label: "Beide tegelijk gebruiken.", feedback: "Gebruik één bediening tegelijk. In deze les is dat de afstandsbediening." },
        { id: "een", label: "Eén bediening gebruiken: de afstandsbediening." }
      ]
    },
    {
      id: "sit-vrij",
      voor: "A",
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
        { id: "filmen", label: "Dan kan de begeleider beter filmen.", feedback: "De vrije ruimte is er voor veiligheid, niet om te filmen." },
        { id: "ruimte", label: "Dan raakt de robot niemand als hij een onverwachte stap zet." },
        { id: "wifi", label: "Dan is het wifisignaal sterker.", feedback: "De 2 m is een veiligheidszone, geen wifiregel." }
      ]
    }
  ]
};
