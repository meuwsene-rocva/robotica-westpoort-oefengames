/* OG-03 v0.2 · Gestructureerde speldata (situaties, keuzes, niveau-2-selectie, afleiders, STOP-afspraak).
   v0.2: antwoorden van Unitree Kennisbank (K1-K3), Engineer (E1-E2) en Onderwijskundige (O1-O8) van 26-12-2026 verwerkt.
   Bronnen (alleen in commentaar, nooit in studenttekst): OG-03 aanvraag v1.0, M1-06 v1.18 §3-§11, factcheck 3-12-2026.
*/
window.OG03_DATA = {
  /* Vaste 5 antwoordkeuzes (M1-06 §5). K1 (Kennisbank 26-12): normale stop Go2 = «Sticks terug naar het midden» (RC10 blz. 5, off);
     het gevolg «stopt met lopen» is eigen afleiding. */
  KEUZES: [
    { id: 1, kort: "Normale stop", uitleg: "Sticks terug naar het midden: de Go2 stopt met lopen." },
    { id: 2, kort: "STOP roepen", uitleg: "Spotter (hand omhoog) → bediener stopt → «Gestopt» → wachten op «Vrij»." },
    { id: 3, kort: "Kort dempen", uitleg: "Student, alleen bij opstarten en afsluiten (G1 alleen met touw op spanning)." },
    { id: 4, kort: "Noodstop", uitleg: "Alleen de begeleider." },
    { id: 5, kort: "Niet starten / niet doorgaan", uitleg: "Melden aan de docent." }
  ],

  /* Niveau-indeling (Onderwijskundige 26-12: niveau 2 = S1, S2, S3, S6, S7, S9; 3 knoppen in willekeurige volgorde) */
  NIVEAU_SITUATIES: {
    2: ["S1", "S2", "S3", "S6", "S7", "S9"],
    3: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
    4: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"]
  },

  /* De 10 situaties uit OG-03 v1.0.
     stappen: array van { goed, optiesN2?, eigenOpties?, prompt?, tussenFeedback?, ladder }
     watGebeurt (alleen niveau 4, exact na S1, S3, S4 en S7 volgens Onderwijskundige 26-12): { vraag, opties, goed, feedbackGoed, ladder }
  */
  SITUATIES: [
    {
      id: "S1",
      titel: "Signaal van de spotter",
      robot: "g1",
      icoon: "hand",
      tekst: "De spotter roept «STOP» en steekt zijn hand op. Jij bedient de robot.",
      sceneBegin: { robot: "g1", g1Stand: "stap", ophangframe: false, spotter: "hand", beg: "rust", bezoeker: false, zoneDicht: false, ballonSpotter: "STOP!" },
      sceneGoed: { robot: "g1", g1Stand: "klaar", ophangframe: false, spotter: "rust", beg: "duim", bezoeker: false, zoneDicht: false, ballonBediener: "Gestopt!", ballonBeg: "Vrij!" },
      stappen: [{
        goed: 2,
        optiesN2: [1, 2, 4],
        ladder: [
          "De spotter roept «STOP». Welke vaste afspraak hoort daarbij?",
          "Kijk naar de spotter met de hand omhoog. Wat moet jij als bediener doen en zeggen?",
          "Eerst stop je, dan zeg je «Gestopt» en wacht je tot de begeleider «Vrij» zegt.",
          "Kies de stap met de STOP-afspraak tussen spotter, bediener en begeleider. Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Stick los en zeg «Gestopt». Je gaat pas verder na «Vrij».",
      watGebeurt: {
        vraag: "Wat gebeurt er nu met de robot?",
        opties: [
          { id: "a", tekst: "Hij staat stil en blijft balanceren. Blijf buiten armbereik." },
          { id: "b", tekst: "Hij wordt slap en zakt meteen in elkaar." },
          { id: "c", tekst: "Hij zet zichzelf helemaal uit." }
        ],
        goed: "a",
        feedbackGoed: "Precies: bij een normale stop blijft de G1 actief balanceren. Daarom blijft iedereen buiten armbereik.",
        ladder: [
          "Blijven de motoren van de G1 aan bij een normale stop, of gaan ze uit?",
          "Bij een normale stop laat je alleen de stick los. De G1 blijft zelf overeind.",
          "Omdat hij actief balanceert, mag niemand dichtbij staan. Probeer het nu zelf.",
          "Kies het antwoord waarin hij stilstaat én blijft balanceren. Probeer het nu zelf."
        ]
      }
    },
    {
      id: "S2",
      titel: "Bezoeker in de rode zone",
      robot: "go2",
      icoon: "zone",
      tekst: "Een bezoeker loopt de rode zone in terwijl de Go2 beweegt.",
      sceneBegin: { robot: "go2", go2Stand: "staan", led: "groen", spotter: "rust", beg: "rust", bezoeker: "inZone", zoneDicht: false },
      sceneGoed: { robot: "go2", go2Stand: "staan", led: "groen", spotter: "hand", beg: "op", bezoeker: "buiten", zoneDicht: false, ballonSpotter: "STOP!", ballonBeg: "Vrij!" },
      stappen: [{
        goed: 2,
        optiesN2: [1, 2, 3],
        ladder: [
          "Wie ziet als eerste dat er iemand in de rode zone loopt, en wat doet die dan?",
          "Kijk naar de rollen. Wie let op de omgeving rond de robot?",
          "De spotter kijkt naar de robot én de omgeving. Bij iemand in rood geef je een duidelijk signaal.",
          "Denk aan de STOP-afspraak: roepen met de hand omhoog, stoppen, wachten op «Vrij». Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Roep STOP. De bediener stopt. Pas verder als rood weer leeg is en de begeleider «Vrij» zegt."
    },
    {
      id: "S3",
      titel: "Gevaar bij losse G1",
      robot: "g1",
      icoon: "schild",
      tekst: "De G1 loopt los en er is gevaar. De bediener reageert niet.",
      sceneBegin: { robot: "g1", g1Stand: "stap", ophangframe: false, spotter: "hand", beg: "rust", bezoeker: false, zoneDicht: false, ballonSpotter: "STOP!" },
      sceneGoed: { robot: "g1", g1Stand: "klaar", ophangframe: false, spotter: "rust", beg: "op", bezoeker: false, zoneDicht: true, ballonBeg: "Zone dicht!" },
      stappen: [{
        goed: 4,
        optiesN2: [1, 3, 4],
        ladder: [
          "Er is direct gevaar en de bediener reageert niet. Wie grijpt dan in?",
          "Kort dempen doe je alleen bij opstarten en afsluiten. Dit is een noodsituatie.",
          "Kijk wie de afstandsbediening van de begeleider in de hand heeft.",
          "Alleen de begeleider bedient de noodstop, nooit een student. Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Dan doet de begeleider de noodstop. Jij niet. Een losse G1 valt dan.",
      watGebeurt: {
        vraag: "Wat gebeurt er nu met de robot?",
        opties: [
          { id: "a", tekst: "Hij blijft netjes rechtop staan." },
          { id: "b", tekst: "Hij valt." },
          { id: "c", tekst: "Hij loopt langzaam terug naar het frame." }
        ],
        goed: "b",
        feedbackGoed: "Klopt: de motoren worden slap en niets houdt hem vast, dus hij valt. Daarom doet alleen de begeleider de noodstop.",
        ladder: [
          "Als bij een noodstop alle motoren slap worden, wat houdt een losse G1 dan nog overeind?",
          "De G1 hangt niet in het frame. Zonder motorkracht kan hij niet balanceren.",
          "Zonder touw en zonder balans blijft hij niet staan.",
          "Denk aan zwaartekracht als alle gewrichten slap zijn. Probeer het nu zelf."
        ]
      }
    },
    {
      id: "S4",
      titel: "Afsluiten in het frame",
      robot: "g1",
      icoon: "frame",
      tekst: "De G1 hangt weer in het ophangframe, het touw staat op spanning. Je wilt afsluiten.",
      sceneBegin: { robot: "g1", g1Stand: "klaar", ophangframe: true, touw: "strak", spotter: "rust", beg: "rust", bezoeker: false, zoneDicht: false },
      sceneGoed: { robot: "g1", g1Stand: "slap", ophangframe: true, touw: "strak", spotter: "rust", beg: "duim", bezoeker: false, zoneDicht: false, ballonBeg: "Netjes." },
      stappen: [{
        goed: 3,
        optiesN2: [1, 3, 4],
        ladder: [
          "De G1 hangt veilig met het touw op spanning. Welke stap doe jij als student vóór je hem uitzet?",
          "Een noodstop is alleen voor de begeleider bij gevaar. Dit is gewoon afsluiten.",
          "Voordat de accu uit mag, moeten de motoren op een rustige manier slap worden.",
          "Dat mag de student zelf doen als het touw strak staat. Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Goed. Nu doe jij de korte demping. Daarna zet je hem uit.",
      watGebeurt: {
        vraag: "Wat gebeurt er nu met de robot?",
        opties: [
          { id: "a", tekst: "Hij zakt slap in het frame." },
          { id: "b", tekst: "Hij blijft actief balanceren op zijn voeten." },
          { id: "c", tekst: "Hij springt los van de haak." }
        ],
        goed: "a",
        feedbackGoed: "Klopt: de motoren worden slap en het frame met het strakke touw vangt hem veilig op.",
        ladder: [
          "Wat doen de motoren bij dempen of noodstop, en wat houdt de G1 tegen?",
          "De motoren geven geen kracht meer, maar het touw staat op spanning.",
          "De G1 valt niet op de grond, omdat hij hangt.",
          "Kies wat er gebeurt als een hangende robot slap wordt. Probeer het nu zelf."
        ]
      }
    },
    {
      id: "S5",
      titel: "Slap touw onder de haak",
      robot: "g1",
      icoon: "touw",
      tekst: "De G1 staat onder de haak, maar het touw is nog slap. Je wilt dempen.",
      sceneBegin: { robot: "g1", g1Stand: "klaar", ophangframe: true, touw: "slap", spotter: "rust", beg: "rust", bezoeker: false, zoneDicht: false },
      sceneGoed: { robot: "g1", g1Stand: "klaar", ophangframe: true, touw: "strak", spotter: "rust", beg: "op", bezoeker: false, zoneDicht: false, ballonBeg: "Eerst op spanning!" },
      stappen: [{
        goed: 5,
        optiesN2: [3, 4, 5],
        ladder: [
          "Wat gebeurt er met de G1 als de motoren slap worden terwijl het touw slap hangt?",
          "Bij dempen houden de motoren de G1 niet meer overeind. Wat houdt hem dan vast?",
          "Kijk naar het touw in het frame. Hangt het strak of slap?",
          "Pas als het touw op spanning staat, mag je doorgaan met dempen. Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Nog niet dempen. Eerst het touw op spanning. Anders zakt hij in elkaar."
    },
    {
      id: "S6",
      titel: "Accu op 15 %",
      robot: "go2",
      icoon: "accu",
      tekst: "Vóór de start kijk je naar de accu. De accu staat op 15 %.",
      sceneBegin: { robot: "go2", go2Stand: "liggen", led: "uit", accuLaag: 15, spotter: "rust", beg: "rust", bezoeker: false, zoneDicht: false },
      sceneGoed: { robot: "go2", go2Stand: "liggen", led: "uit", accuLaag: 15, spotter: "rust", beg: "duim", bezoeker: false, zoneDicht: false, ballonBeg: "Goed gemeld!" },
      stappen: [{
        goed: 5,
        optiesN2: [1, 3, 5],
        ladder: [
          "Wat is onze schoolregel voor het minimum percentage van de accu vóór de start?",
          "Mag je starten als de accu onder de 20 % staat?",
          "De accu is 15 %. Dat is te laag om te beginnen.",
          "Kies de stap waarmee je niet start en het meldt aan de docent. Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Onder 20 % start je niet. Meld het. Dit is een schoolregel."
    },
    {
      id: "S7",
      titel: "Langzaam geel knipperende kop",
      robot: "go2",
      icoon: "lamp",
      tekst: "De kop van de Go2 laat langzaam geel knipperen zien tijdens het lopen.",
      sceneBegin: { robot: "go2", go2Stand: "staan", led: "geel", spotter: "rust", beg: "rust", bezoeker: false, zoneDicht: false },
      sceneTussen: { robot: "go2", go2Stand: "liggen", led: "geel", spotter: "rust", beg: "op", bezoeker: false, zoneDicht: false },
      sceneGoed: { robot: "go2", go2Stand: "liggen", led: "geel", spotter: "rust", beg: "duim", bezoeker: false, zoneDicht: false, ballonBeg: "Goed gestopt en gemeld." },
      stappen: [
        {
          goed: 1,
          optiesN2: [1, 3, 4],
          tussenFeedback: "Goed, eerst stoppen en laten liggen. Wat doe je meteen daarna?",
          ladder: [
            "De Go2 loopt nog en zijn kop knippert geel. Wat is de allereerste stap tijdens het lopen?",
            "Langzaam geel knipperen betekent een lage accu. Laat je hem doorlopen of zet je hem eerst stil?",
            "Zet de Go2 eerst rustig stil met de gewone stop, voordat je de volgende stap kiest.",
            "Kies eerst de normale stop. Daarna volgt stap 2. Probeer het nu zelf."
          ]
        },
        {
          goed: 5,
          optiesN2: [3, 5],
          /* Niveau 2 stap 2: eigen afleider «Gewoon verder oefenen» (Onderwijskundige 26-12) */
          optiesN2Extra: [{ id: "verder", kort: "Gewoon verder oefenen", uitleg: "De oefening gewoon afmaken." }],
          prompt: "Stap 2 van 2: de Go2 staat stil en ligt. Wat doe je nu?",
          ladder: [
            "De Go2 staat stil met een lage accu. Ga je door met de oefening of meld je het?",
            "Je laat de Go2 liggen en gaat niet verder lopen.",
            "Wie moet weten dat de accu bijna leeg is?",
            "Kies de stap voor niet doorgaan en melden aan de docent. Probeer het nu zelf."
          ]
        }
      ],
      feedbackGoed: "Direct stoppen en laten liggen. Meld het aan de docent.",
      watGebeurt: {
        vraag: "Stel dat je de Go2 daarna kort dempt bij het afsluiten: wat gebeurt er dan?",
        opties: [
          { id: "a", tekst: "De Go2 blijft stijf op zijn vier poten staan." },
          { id: "b", tekst: "De Go2 wordt slap en zakt door zijn poten." },
          { id: "c", tekst: "De Go2 loopt automatisch terug naar de lader." }
        ],
        goed: "b",
        feedbackGoed: "Klopt: bij dempen worden de motoren slap en zakt de Go2 door zijn poten.",
        ladder: [
          "Wat betekent dempen voor de motoren in de poten van de Go2?",
          "Als de motoren slap worden, houden ze het gewicht van de Go2 niet meer omhoog.",
          "De Go2 zakt dan rustig naar beneden.",
          "Kies het antwoord waarin de Go2 slap wordt en door zijn poten zakt. Probeer het nu zelf."
        ]
      }
    },
    {
      id: "S8",
      titel: "Na een noodstop bij de G1",
      robot: "g1",
      icoon: "zone",
      tekst: "Na een noodstop of een val ligt de G1 op de grond. Mag je de rode zone in om hem te helpen?",
      sceneBegin: { robot: "g1", g1Stand: "verborgen", ophangframe: false, spotter: "rust", beg: "op", bezoeker: false, zoneDicht: true, ballonBeg: "Blijf buiten de zone!" },
      sceneGoed: { robot: "g1", g1Stand: "verborgen", ophangframe: false, spotter: "rust", beg: "duim", bezoeker: false, zoneDicht: true, ballonBeg: "Eerst check: in demping of uit." },
      stappen: [{
        goed: 5,
        optiesN2: [1, 3, 5],
        ladder: [
          "Weet je zeker dat de robot veilig is als hij op de grond ligt na een noodstop?",
          "Wie mag eerst controleren of de G1 in demping staat of uit is?",
          "Zolang de begeleider niets heeft vrijgegeven, blijft iedereen uit de rode zone.",
          "Je gaat dus niet door en pakt de robot niet vast. Kies de passende stap. Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Nee. De rode zone blijft dicht. Niemand pakt de G1 vast en niemand loopt naar binnen tot de begeleider heeft gezien dat de robot in demping staat of uit is en «Vrij» geeft."
    },
    {
      id: "S9",
      titel: "Hardop «stop» roepen tegen de robot",
      robot: "go2",
      icoon: "spraak",
      tekst: "Iemand zegt hardop «stop» tegen de robot. Is dat een noodstop?",
      sceneBegin: { robot: "go2", go2Stand: "staan", led: "groen", spotter: "rust", beg: "rust", bezoeker: "buiten", zoneDicht: false },
      sceneGoed: { robot: "go2", go2Stand: "staan", led: "groen", spotter: "rust", beg: "duim", bezoeker: "buiten", zoneDicht: false, ballonBeg: "Afstandsbediening gaat altijd voor." },
      stappen: [{
        goed: "nee",
        eigenOpties: [
          { id: "ja", kort: "Ja", uitleg: "De robot stopt dan altijd meteen." },
          { id: "nee", kort: "Nee", uitleg: "Spraak is nooit een noodstop. De afstandsbediening van de begeleider gaat altijd voor." },
          { id: "go2", kort: "Alleen bij de Go2", uitleg: "Bij de G1 niet, maar bij de Go2 wel." }
        ],
        ladder: [
          "Mag je bij gevaar vertrouwen op spraakherkenning van een robot?",
          "In een hal met geluid kan een robot een stem missen of verkeerd verstaan.",
          "Wat gaat bij een noodstop altijd voor?",
          "Spraak is nooit een noodstop. Kies het juiste antwoord. Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Nee. Spraak is nooit een noodstop. De afstandsbediening van de begeleider gaat altijd voor."
    },
    {
      id: "S10",
      titel: "Brandlucht bij de laadbox",
      robot: "laadbox",
      icoon: "geur",
      tekst: "Je ruikt brandlucht bij de laadbox.",
      sceneBegin: { robot: "laadbox", geur: true, spotter: "rust", beg: "op", bezoeker: false, zoneDicht: true },
      sceneGoed: { robot: "laadbox", geur: true, spotter: "rust", beg: "op", bezoeker: false, zoneDicht: true, ballonBeg: "Ruimte uit, deur dicht, 112 en BHV!" },
      stappen: [{
        goed: "verlaten",
        eigenOpties: [
          { id: "verlaten", kort: "Ruimte verlaten, deur dicht, 112 en BHV", uitleg: "Niet zelf blussen." },
          { id: "blussen", kort: "Zelf blussen", uitleg: "Meteen water of een blusser erop zetten." },
          { id: "openen", kort: "Laadbox openen en kijken", uitleg: "Kijken welke accu warm wordt." }
        ],
        ladder: [
          "Een accu met brandlucht kan giftige rook geven of plots ontbranden. Blijf je in de ruimte?",
          "Zelf de box openen of blussen is gevaarlijk bij accu's.",
          "Mensen gaan altijd eerst: weg uit de ruimte en hulpdiensten waarschuwen.",
          "Kies de stap met ruimte verlaten, deur dicht, 112 en BHV. Probeer het nu zelf."
        ]
      }],
      feedbackGoed: "Ruimte verlaten, deur dicht, 112 en BHV. Niet zelf blussen."
    }
  ],

  /* STOP-afspraak (één keer per ronde): 3 kaarten in volgorde + wie zegt het */
  STOP_AFSPRAAK: {
    kaarten: [
      { id: "stop", woord: "«STOP»", detail: "met hand omhoog", wie: "spotter", positie: 1 },
      { id: "gestopt", woord: "«Gestopt»", detail: "na het loslaten van de stick", wie: "bediener", positie: 2 },
      { id: "vrij", woord: "«Vrij»", detail: "pas dan ga je verder", wie: "begeleider", positie: 3 }
    ],
    rollen: [
      { id: "spotter", label: "Spotter" },
      { id: "bediener", label: "Bediener" },
      { id: "begeleider", label: "Begeleider" }
    ],
    ladderVolgorde: [
      "Wat moet de bediener eerst laten weten, voordat iemand «Vrij» kan zeggen?",
      "Eerst roept iemand dat het moet stoppen. Daarna bevestigt de bediener dat de robot stilstaat.",
      "«Vrij» komt altijd als laatste, pas als alles weer veilig is.",
      "Zet ze op volgorde: eerst het signaal, dan de bevestiging van stilstand, dan toestemming om verder te gaan. Probeer het nu zelf."
    ],
    ladderWie: [
      "Kijk goed naar de drie rollen: wie let op de omgeving, wie bedient, en wie geeft de ruimte vrij?",
      "De spotter kijkt rond en geeft het eerste signaal met de hand omhoog.",
      "De bediener stopt de robot en meldt dat hij stilstaat.",
      "Alleen de begeleider beslist wanneer het weer veilig is en zegt «Vrij». Probeer het nu zelf."
    ],
    feedbackGoed: "Goed! Spotter roept «STOP» (hand omhoog) → bediener stopt en zegt «Gestopt» → pas na «Vrij» van de begeleider ga je verder."
  },

  /* B1/NT2-woordenlijst (uitlegknop) */
  WOORDEN: [
    { term: "Normale stop", uitleg: "Sticks terug naar het midden (loslaten): de Go2 stopt met lopen." },
    { term: "Dempen", uitleg: "De motoren worden slap. De Go2 zakt door zijn poten; de G1 zakt slap in het frame (of valt als hij los is)." },
    { term: "Noodstop", uitleg: "Direct ingrijpen bij gevaar. Dat doet alleen de begeleider, nooit een student." },
    { term: "Spotter", uitleg: "Student die let op de robot én de omgeving, en «STOP» roept met de hand omhoog." },
    { term: "Bediener", uitleg: "Student met de afstandsbediening die de robot bestuurt en «Gestopt» zegt na een stop." },
    { term: "Begeleider", uitleg: "Docent of praktijkbegeleider. Houdt overzicht, doet de noodstop en zegt «Vrij»." }
  ]
};
