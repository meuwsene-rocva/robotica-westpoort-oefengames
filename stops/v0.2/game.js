/* OG-03 v0.2 · Stoppen: welke stop, wie doet het, wat gebeurt er?
   Formatieve 3D-halgame · AI-werkmodel fase 3 · Robotica Westpoort.
   Coachingsregel: bij fout eerst een vraag, dan 3 hints, reden pas na goed antwoord, nooit voorzeggen.
   Geen score, geen timer, geen rood als foutsignaal, geen noodstop als reactietest, geen knopnamen.
*/
(function () {
  "use strict";
  var DATA = window.OG03_DATA;
  var SET = window.SETTINGS || { KNOPNAMEN: false, docent: false };
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- opslag (localStorage + in-memory fallback) ---------- */
  var OPSLAG_SLEUTEL = "rw-oefengames:stops:v1";
  var opslagOk = true;
  function legeVoortgang() {
    return {
      schema: 1,
      niveau: 3,
      voortgang: {
        2: { foutloos: {}, stopAfspraak: false },
        3: { foutloos: {}, stopAfspraak: false },
        4: { foutloos: {}, stopAfspraak: false }
      }
    };
  }
  var opslag = legeVoortgang();

  function leesOpslag() {
    try {
      var raw = window.localStorage.getItem(OPSLAG_SLEUTEL);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.schema === 1 && parsed.voortgang) {
        [2, 3, 4].forEach(function (n) {
          var v = parsed.voortgang[n];
          if (v && typeof v === "object") {
            opslag.voortgang[n].foutloos = v.foutloos && typeof v.foutloos === "object" ? v.foutloos : {};
            opslag.voortgang[n].stopAfspraak = !!v.stopAfspraak;
          }
        });
        if (parsed.niveau === 2 || parsed.niveau === 3 || parsed.niveau === 4) opslag.niveau = parsed.niveau;
      }
    } catch (e) {
      opslagOk = false;
    }
  }
  function schrijfOpslag() {
    try {
      window.localStorage.setItem(OPSLAG_SLEUTEL, JSON.stringify(opslag));
    } catch (e) {
      opslagOk = false;
    }
  }
  leesOpslag();

  /* URL-parameter ?niveau=2|3|4 zet niveau vast voor de student */
  var vastNiveau = null;
  try {
    var qs = new URLSearchParams(window.location.search);
    var nv = qs.get("niveau");
    if (nv === "2" || nv === "3" || nv === "4") {
      vastNiveau = parseInt(nv, 10);
      opslag.niveau = vastNiveau;
    }
  } catch (e) { /* negeer */ }

  /* ---------- geluid (Web Audio API, subtiel, mute-knop, geen autoplay, geen buzzer) ---------- */
  var GELUID_SLEUTEL = "rw-oefengames:stops:geluid";
  var GL = { aan: true, geheugen: null, ctx: null, gebruiker: false, kapot: false, gespeeld: [], pogingen: 0 };
  function leesGeluid() {
    try {
      var v = window.localStorage.getItem(GELUID_SLEUTEL);
      if (v === "uit") GL.aan = false;
      else if (v === "aan") GL.aan = true;
    } catch (e) {
      if (GL.geheugen === "uit") GL.aan = false;
    }
  }
  function schrijfGeluid() {
    GL.geheugen = GL.aan ? "aan" : "uit";
    try { window.localStorage.setItem(GELUID_SLEUTEL, GL.geheugen); } catch (e) { /* alleen geheugen */ }
  }
  leesGeluid();
  ["pointerdown", "keydown", "touchstart", "mousedown"].forEach(function (ev) {
    document.addEventListener(ev, function () { GL.gebruiker = true; }, true);
  });

  function audioCtx() {
    if (GL.kapot) return null;
    if (GL.ctx) return GL.ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (typeof AC !== "function") { GL.kapot = true; return null; }
      GL.ctx = new AC();
    } catch (e) { GL.kapot = true; GL.ctx = null; }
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
  var KLANKEN = {
    klik: function (ctx, t) { toon(ctx, t, 520, 0.045, 0.018, "sine", 560); },
    goed: function (ctx, t) { toon(ctx, t, 620, 0.08, 0.022, "sine", 720); },
    fout: function (ctx, t) { toon(ctx, t, 300, 0.06, 0.022, "triangle", 265); },
    klaar: function (ctx, t) {
      toon(ctx, t, 523.25, 0.2, 0.022, "sine");
      toon(ctx, t + 0.09, 659.25, 0.2, 0.022, "sine");
      toon(ctx, t + 0.18, 783.99, 0.26, 0.024, "sine");
    }
  };
  function speel(naam) {
    GL.pogingen++;
    if (!GL.aan || !GL.gebruiker || GL.kapot || !KLANKEN[naam]) return false;
    try {
      var ctx = audioCtx();
      if (!ctx) return false;
      if (ctx.state === "suspended" && ctx.resume) { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
      KLANKEN[naam](ctx, ctx.currentTime + 0.01);
      GL.gespeeld.push(naam);
      return true;
    } catch (e) { GL.kapot = true; return false; }
  }

  /* ---------- voorlezen (niveau 2, Web Speech API lokaal) ---------- */
  function heeftVoorleesStem() {
    try {
      if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return false;
      var stemmen = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      if (!stemmen || stemmen.length === 0) return true; /* stemmen laden soms asynchroon */
      return stemmen.some(function (v) { return /^nl/i.test(v.lang || ""); });
    } catch (e) { return false; }
  }
  function leesVoor(tekst) {
    try {
      if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return;
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(tekst);
      u.lang = "nl-NL";
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch (e) { /* stil negeren */ }
  }
  function stopVoorlezen() {
    try { if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (e) {}
  }

  /* ---------- spelstatus ---------- */
  var S = {
    scherm: "start", /* start | overzicht | situatie | stop | eind */
    niveau: vastNiveau || opslag.niveau || 3,
    sitId: null,
    stapIdx: 0,
    fase: "keuze", /* keuze | watGebeurt | klaar */
    foutInRonde: false,
    ladderNiveau: -1,
    gekozenFoutId: null,
    coach: { soort: "neutraal", label: "Kies een stap", tekst: "Bekijk de situatie in de hal en kies de goede stap." },
    stopOrder: ["vrij", "stop", "gestopt"],
    stopKeuze: { stop: { pos: null, wie: null }, gestopt: { pos: null, wie: null }, vrij: { pos: null, wie: null } },
    stopFout: false,
    stopLadder: -1,
    stopKlaar: false,
    mengorde: {},
    dialoog: null /* null | "reset" | "woorden" */
  };

  function vg() { return opslag.voortgang[S.niveau]; }
  function sitIdsVoorNiveau(n) { return DATA.NIVEAU_SITUATIES[n] || DATA.NIVEAU_SITUATIES[3]; }
  function vindSit(id) {
    for (var i = 0; i < DATA.SITUATIES.length; i++) if (DATA.SITUATIES[i].id === id) return DATA.SITUATIES[i];
    return null;
  }
  function telBadges() {
    var ids = sitIdsVoorNiveau(S.niveau), v = vg(), c = 0;
    ids.forEach(function (id) { if (v.foutloos[id]) c++; });
    if (v.stopAfspraak) c++;
    return { gehaald: c, totaal: ids.length + 1, sitGehaald: ids.filter(function (id) { return !!v.foutloos[id]; }).length, sitTotaal: ids.length };
  }
  function allesKlaar() { var t = telBadges(); return t.gehaald === t.totaal; }

  /* ---------- DOM-hulpjes ---------- */
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = txt;
    return n;
  }
  function rLogoSvg() {
    return '<svg class="logo" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<rect width="32" height="32" rx="7" fill="#E4002B"/>' +
      '<path d="M9 24V8h8.2c3.2 0 5.3 1.8 5.3 4.7 0 2.1-1.1 3.6-3 4.2L23 24h-3.9l-3.1-6.5H12.5V24H9zm3.5-9.4h4.3c1.4 0 2.2-.7 2.2-1.9s-.8-1.9-2.2-1.9h-4.3v3.8z" fill="#FFFFFF"/>' +
      '</svg>';
  }
  function pictogramSvg(soort) {
    var p = {
      hand: '<path d="M12 4v9m-3-7v7m6-6v6m3-3v5a6 6 0 0 1-12 0v-4" stroke="#1F2A3A" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
      zone: '<rect x="4" y="6" width="16" height="12" rx="2" stroke="#1F2A3A" stroke-width="1.8" fill="none" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="2.5" fill="#1F2A3A"/>',
      schild: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" stroke="#1F2A3A" stroke-width="1.8" fill="none"/>',
      frame: '<path d="M5 20V5h14v15M12 5v6" stroke="#1F2A3A" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
      touw: '<path d="M6 5h12M12 5c3 4-3 7 0 11" stroke="#1F2A3A" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
      accu: '<rect x="4" y="7" width="14" height="10" rx="2" stroke="#1F2A3A" stroke-width="1.8" fill="none"/><path d="M18 10h2v4h-2M7 10h3v4H7z" fill="#1F2A3A"/>',
      lamp: '<circle cx="12" cy="10" r="4.5" stroke="#1F2A3A" stroke-width="1.8" fill="none"/><path d="M10 17h4M10.5 20h3" stroke="#1F2A3A" stroke-width="1.8" stroke-linecap="round"/>',
      spraak: '<path d="M4 6h16v10H9l-5 4V6z" stroke="#1F2A3A" stroke-width="1.8" fill="none" stroke-linejoin="round"/>',
      geur: '<path d="M8 17c-1-3 2-5 1-8M12 17c-1-3 2-5 1-8M16 17c-1-3 2-5 1-8" stroke="#1F2A3A" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    };
    return '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">' + (p[soort] || p.hand) + '</svg>';
  }

  /* ---------- header met mute-knop ---------- */
  function maakHeader() {
    var h = el("header");
    h.innerHTML = rLogoSvg();
    var m = el("div", "merk");
    m.appendChild(el("strong", null, "Robotica Westpoort · Stoppen: welke stop en wie?"));
    m.appendChild(el("span", null, "Begrijpen, bouwen en bedienen"));
    h.appendChild(m);

    var acties = el("div", "headeracties");
    var gk = el("button", "geluidknop");
    gk.type = "button";
    gk.id = "btn-geluid";
    gk.setAttribute("aria-pressed", GL.aan ? "true" : "false");
    gk.setAttribute("aria-label", GL.aan ? "Geluid aan. Zet het geluid uit." : "Geluid uit. Zet het geluid aan.");
    gk.title = GL.aan ? "Geluid aan" : "Geluid uit";
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "geluidicoon"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path d="M4 9h3l4-3.5v13L7 15H4z" fill="#1F2A3A"/>' + (GL.aan
      ? '<path d="M14 8.5a4.5 4.5 0 0 1 0 7M16.5 6a8 8 0 0 1 0 12" stroke="#1F2A3A" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
      : '<path d="M14.5 9.5l6 5M20.5 9.5l-6 5" stroke="#1F2A3A" stroke-width="1.8" stroke-linecap="round"/>');
    gk.appendChild(s);
    gk.appendChild(el("span", null, GL.aan ? "Geluid aan" : "Geluid uit"));
    gk.addEventListener("click", function () {
      GL.gebruiker = true;
      GL.aan = !GL.aan;
      schrijfGeluid();
      if (GL.aan) speel("klik");
      teken();
    });
    acties.appendChild(gk);

    var t = telBadges();
    var bt = el("span", "badgeteller", "MBO " + S.niveau + " · " + t.gehaald + "/" + t.totaal);
    bt.id = "badgeteller";
    acties.appendChild(bt);
    h.appendChild(acties);
    return h;
  }

  /* ---------- schermen ---------- */
  function tekenStart(hoofd) {
    var w = el("div", "startwrap");
    w.appendChild(el("h1", null, "Stoppen: welke stop, wie doet het, wat gebeurt er?"));
    w.appendChild(el("p", "lead", "Je staat in de hal met de Go2 en de G1. Kies per situatie de veilige stap en oefen de STOP-afspraak. Je oefent als spotter en als bediener. Je oefent zelf, zonder AI. Je krijgt geen cijfer. Je mag fouten maken."));

    var kaarten = el("div", "startkaarten");
    [
      ["1. Kijk naar de hal", "Zie wat er gebeurt met de robot, de rode zone en het team."],
      ["2. Kies de goede stap", "Bij een fout krijg je eerst een vraag en daarna hints."],
      ["3. Oefen zonder tijdsdruk", "Geen score, geen timer en geen noodstop als reactietest."]
    ].forEach(function (k) {
      var c = el("div", "startkaart");
      c.appendChild(el("strong", null, k[0]));
      c.appendChild(el("span", null, k[1]));
      kaarten.appendChild(c);
    });
    w.appendChild(kaarten);

    w.appendChild(el("p", "meta", vastNiveau
      ? "Je docent heeft je niveau vastgezet op MBO niveau " + vastNiveau + "."
      : "Kies je MBO-niveau:"));

    var rij = el("div", "niveaurij");
    [
      [2, "MBO niveau 2", "6 situaties · 3 keuzes · voorlezen"],
      [3, "MBO niveau 3", "10 situaties · 5 keuzes"],
      [4, "MBO niveau 4", "10 situaties + «wat gebeurt er?»"]
    ].forEach(function (n) {
      var b = el("button", "nivbtn");
      b.type = "button";
      b.id = "niv-" + n[0];
      b.setAttribute("aria-pressed", S.niveau === n[0] ? "true" : "false");
      if (vastNiveau !== null) b.disabled = true;
      b.appendChild(el("strong", null, n[1]));
      b.appendChild(el("span", null, n[2]));
      b.addEventListener("click", function () {
        if (vastNiveau !== null) return;
        S.niveau = n[0];
        opslag.niveau = n[0];
        schrijfOpslag();
        speel("klik");
        teken();
      });
      rij.appendChild(b);
    });
    w.appendChild(rij);

    var acties = el("div", "actierij");
    var startBtn = el("button", "btn primair", "Naar de oefening");
    startBtn.type = "button";
    startBtn.id = "btn-start";
    startBtn.addEventListener("click", function () {
      speel("klik");
      S.scherm = "overzicht";
      teken();
    });
    acties.appendChild(startBtn);
    w.appendChild(acties);

    if (!opslagOk) {
      w.appendChild(el("p", "opslagmelding", "Je voortgang wordt op dit apparaat niet bewaard."));
    }
    hoofd.appendChild(w);
  }

  function tekenOverzicht(hoofd) {
    if (!opslagOk) {
      hoofd.appendChild(el("div", "opslagmelding", "Je voortgang wordt op dit apparaat niet bewaard."));
    }
    var t = telBadges();
    var vb = el("div", "voortgangbalk");
    vb.appendChild(el("span", "voortgangtekst",
      "Niveau " + S.niveau + " · Situaties foutloos: " + t.sitGehaald + " van " + t.sitTotaal +
      " · STOP-afspraak: " + (vg().stopAfspraak ? "gehaald" : "nog doen")));
    var knoppen = el("div", "actierij");
    if (allesKlaar()) {
      var eindBtn = el("button", "btn klein navy", "Bekijk eindscherm");
      eindBtn.type = "button";
      eindBtn.addEventListener("click", function () { S.scherm = "eind"; teken(); });
      knoppen.appendChild(eindBtn);
    }
    var wBtn = el("button", "btn klein", "Woorden");
    wBtn.type = "button"; wBtn.id = "btn-woorden";
    wBtn.addEventListener("click", function () { S.dialoog = "woorden"; teken(); });
    knoppen.appendChild(wBtn);

    if (vastNiveau === null) {
      var nivBtn = el("button", "btn klein", "Ander niveau");
      nivBtn.type = "button"; nivBtn.id = "btn-ander-niveau";
      nivBtn.addEventListener("click", function () { S.scherm = "start"; teken(); });
      knoppen.appendChild(nivBtn);
    }
    var resetBtn = el("button", "btn klein", "Opnieuw beginnen");
    resetBtn.type = "button"; resetBtn.id = "btn-reset";
    resetBtn.addEventListener("click", function () { S.dialoog = "reset"; teken(); });
    knoppen.appendChild(resetBtn);
    vb.appendChild(knoppen);
    hoofd.appendChild(vb);

    var grid = el("div", "rondes");
    var ids = sitIdsVoorNiveau(S.niveau);
    ids.forEach(function (id, idx) {
      var sit = vindSit(id);
      var gehaald = !!vg().foutloos[id];
      var k = el("button", "kaart" + (gehaald ? " gehaald" : ""));
      k.type = "button";
      k.id = "kaart-" + id;
      k.appendChild(el("span", "kmeta", "Situatie " + (idx + 1) + (S.niveau === 4 && sit.watGebeurt ? " · + vraag" : "")));
      k.appendChild(el("strong", null, sit.titel));
      k.appendChild(el("span", "kstatus", gehaald ? "Badge: foutloos gehaald" : "Nog oefenen"));
      k.addEventListener("click", function () {
        speel("klik");
        openSituatie(id);
      });
      grid.appendChild(k);
    });

    /* STOP-afspraak kaart */
    var saGehaald = !!vg().stopAfspraak;
    var sk = el("button", "kaart stopkaart" + (saGehaald ? " gehaald" : ""));
    sk.type = "button";
    sk.id = "kaart-STOP";
    sk.appendChild(el("span", "kmeta", "Vaste afspraak"));
    sk.appendChild(el("strong", null, "STOP – Gestopt – Vrij"));
    sk.appendChild(el("span", "kstatus", saGehaald ? "Badge: foutloos gehaald" : "Zet op volgorde + wie zegt het"));
    sk.addEventListener("click", function () {
      speel("klik");
      openStopAfspraak();
    });
    grid.appendChild(sk);

    hoofd.appendChild(grid);
  }

  function openSituatie(id) {
    stopVoorlezen();
    S.scherm = "situatie";
    S.sitId = id;
    S.stapIdx = 0;
    S.mengorde = {};
    S.fase = "keuze";
    S.foutInRonde = false;
    S.ladderNiveau = -1;
    S.gekozenFoutId = null;
    S.coach = { soort: "neutraal", label: "Kies een stap", tekst: "Bekijk de situatie in de hal en kies wat je doet." };
    teken();
  }

  /* Niveau 2: 3 knoppen in willekeurige volgorde (Onderwijskundige 26-12). De volgorde blijft gelijk
     zolang dezelfde stap open staat (ook na een fout of bij vergroten/verkleinen), en wordt opnieuw
     geschud bij een nieuwe stap, een nieuwe situatie of «Opnieuw proberen». */
  function schud(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function optiesVoorHuidigeStap(sit, stap) {
    if (stap.eigenOpties && S.niveau !== 2) return stap.eigenOpties;
    if (S.niveau === 2 && (stap.optiesN2 || stap.eigenOpties)) {
      var basis = stap.eigenOpties ? stap.eigenOpties.slice()
        : DATA.KEUZES.filter(function (k) { return stap.optiesN2.indexOf(k.id) !== -1; });
      if (stap.optiesN2Extra) basis = basis.concat(stap.optiesN2Extra);
      var sleutel = sit.id + ":" + S.stapIdx;
      if (!S.mengorde[sleutel]) S.mengorde[sleutel] = schud(basis.map(function (o) { return o.id; }));
      var orde = S.mengorde[sleutel];
      return orde.map(function (id) {
        return basis.filter(function (o) { return o.id === id; })[0];
      }).filter(Boolean);
    }
    return DATA.KEUZES;
  }

  function kiesAntwoord(sit, optieId) {
    var stap = sit.stappen[S.stapIdx];
    if (optieId === stap.goed) {
      speel("goed");
      S.gekozenFoutId = null;
      S.ladderNiveau = -1;
      if (S.stapIdx + 1 < sit.stappen.length) {
        S.stapIdx++;
        S.coach = { soort: "goed", label: "Stap 1 goed", tekst: stap.tussenFeedback || "Goed. Kies nu stap 2." };
      } else if (S.niveau === 4 && sit.watGebeurt) {
        S.fase = "watGebeurt";
        S.coach = { soort: "goed", label: "Goed gekozen", tekst: sit.feedbackGoed + " Beantwoord nu de vervolgvraag." };
      } else {
        rondSituatieAf(sit);
      }
    } else {
      speel("fout");
      S.foutInRonde = true;
      S.gekozenFoutId = optieId;
      S.ladderNiveau = Math.min(S.ladderNiveau + 1, 3);
      var lbl = S.ladderNiveau === 0 ? "Vraag" : ("Hint " + S.ladderNiveau + " van 3");
      S.coach = { soort: S.ladderNiveau === 0 ? "fout" : "vraag", label: lbl, tekst: stap.ladder[S.ladderNiveau] };
    }
    teken();
  }

  function kiesWatGebeurt(sit, optieId) {
    var wg = sit.watGebeurt;
    if (optieId === wg.goed) {
      speel("goed");
      S.gekozenFoutId = null;
      S.ladderNiveau = -1;
      rondSituatieAf(sit, wg.feedbackGoed);
    } else {
      speel("fout");
      S.foutInRonde = true;
      S.gekozenFoutId = optieId;
      S.ladderNiveau = Math.min(S.ladderNiveau + 1, 3);
      var lbl = S.ladderNiveau === 0 ? "Vraag" : ("Hint " + S.ladderNiveau + " van 3");
      S.coach = { soort: S.ladderNiveau === 0 ? "fout" : "vraag", label: lbl, tekst: wg.ladder[S.ladderNiveau] };
    }
    teken();
  }

  function rondSituatieAf(sit, extraTekst) {
    S.fase = "klaar";
    var reden = extraTekst ? (sit.feedbackGoed + " " + extraTekst) : sit.feedbackGoed;
    if (!S.foutInRonde) {
      vg().foutloos[sit.id] = true;
      schrijfOpslag();
      speel("klaar");
      S.coach = { soort: "goed", label: "Badge gehaald (foutloos)", tekst: reden };
    } else {
      S.coach = { soort: "fout", label: "Gelukt, maar met fouten", tekst: reden + " Probeer deze situatie nog een keer zonder fouten voor de badge." };
    }
  }

  function tekenSituatie(hoofd) {
    var sit = vindSit(S.sitId);
    var grid = el("div", "spelgrid");

    /* Linkerkolom: situatie + 3D hal */
    var sKol = el("div", "scenekolom");
    var kop = el("div", "sitkop");
    var ico = el("div", "siticoon");
    ico.innerHTML = pictogramSvg(sit.icoon);
    kop.appendChild(ico);

    var tw = el("div", "sittekstwrap");
    var ids = sitIdsVoorNiveau(S.niveau);
    var nr = ids.indexOf(sit.id) + 1;
    tw.appendChild(el("div", "sitlabel", "Situatie " + nr + " van " + ids.length + " · " + sit.titel));
    var stap = sit.stappen[S.stapIdx];
    var tekstNu = (S.fase === "keuze" && stap && stap.prompt) ? stap.prompt : sit.tekst;
    tw.appendChild(el("div", "sittekst", tekstNu));
    /* Situaties met twee stappen (S7): toon duidelijk «Stap 1 van 2» / «Stap 2 van 2» */
    var stapLabel = null;
    if (sit.stappen.length > 1) {
      var stapNr = S.fase === "keuze" ? S.stapIdx + 1 : sit.stappen.length;
      stapLabel = "Stap " + stapNr + " van " + sit.stappen.length;
      var sb = el("div", "stapbadge", stapLabel);
      sb.id = "stapbadge";
      tw.appendChild(sb);
    }
    kop.appendChild(tw);

    if (S.niveau === 2 && heeftVoorleesStem()) {
      var vl = el("button", "btn klein", "Lees voor");
      vl.type = "button"; vl.id = "btn-voorlees";
      vl.addEventListener("click", function () {
        var opts = optiesVoorHuidigeStap(sit, stap).map(function (o) { return o.kort + "."; }).join(" ");
        leesVoor((stapLabel ? stapLabel + ". " : "") + tekstNu + " Keuzes: " + opts);
      });
      kop.appendChild(vl);
    }
    sKol.appendChild(kop);

    var halWrap = el("div", "halwrap");
    halWrap.id = "halwrap";
    sKol.appendChild(halWrap);
    grid.appendChild(sKol);

    /* Rechterkolom: keuzes + coach */
    var kKol = el("div", "keuzekolom");
    if (S.fase === "keuze") {
      kKol.appendChild(el("div", "keuzekop", "Wat kies je nu:"));
      var opts = optiesVoorHuidigeStap(sit, stap);
      var lijst = el("div", "keuzes " + (opts.length > 3 ? "vijf" : "drie"));
      opts.forEach(function (o) {
        var b = el("button", "keuzeknop" + (S.gekozenFoutId === o.id ? " gekozen-fout" : ""));
        b.type = "button";
        b.setAttribute("data-optie", String(o.id));
        b.appendChild(el("strong", null, o.kort));
        if (o.uitleg) b.appendChild(el("span", null, o.uitleg));
        b.addEventListener("click", function () { kiesAntwoord(sit, o.id); });
        lijst.appendChild(b);
      });
      kKol.appendChild(lijst);
    } else if (S.fase === "watGebeurt") {
      var wg = sit.watGebeurt;
      kKol.appendChild(el("div", "keuzekop", "Niveau 4 · " + wg.vraag));
      var lijst4 = el("div", "keuzes drie");
      wg.opties.forEach(function (o) {
        var b = el("button", "keuzeknop" + (S.gekozenFoutId === o.id ? " gekozen-fout" : ""));
        b.type = "button";
        b.setAttribute("data-wg", o.id);
        b.appendChild(el("strong", null, o.tekst));
        b.addEventListener("click", function () { kiesWatGebeurt(sit, o.id); });
        lijst4.appendChild(b);
      });
      kKol.appendChild(lijst4);
    }

    var coach = el("div", "coach " + S.coach.soort);
    coach.id = "coach";
    coach.setAttribute("aria-live", "polite");
    coach.appendChild(el("div", "coachlabel", S.coach.label));
    coach.appendChild(el("div", "coachtekst", S.coach.tekst));

    if (SET.docent) {
      var docTekst = S.fase === "watGebeurt"
        ? "Docent-antwoord (vervolgvraag): " + sit.watGebeurt.goed
        : "Docent-antwoord: stap " + (S.stapIdx + 1) + " = " + stap.goed;
      coach.appendChild(el("div", "docentbalk", docTekst));
    }

    if (S.fase === "klaar") {
      var ar = el("div", "actierij");
      if (S.foutInRonde) {
        var opn = el("button", "btn klein", "Opnieuw proberen");
        opn.type = "button"; opn.id = "btn-opnieuw-sit";
        opn.addEventListener("click", function () { openSituatie(sit.id); });
        ar.appendChild(opn);
      }
      var nextIdx = nr; /* nr is 1-based, dus ids[nr] is de volgende */
      if (allesKlaar()) {
        var eind = el("button", "btn primair klein", "Naar het eindscherm");
        eind.type = "button"; eind.id = "btn-naar-eind";
        eind.addEventListener("click", function () { S.scherm = "eind"; teken(); });
        ar.appendChild(eind);
      } else if (nextIdx < ids.length) {
        var volg = el("button", "btn primair klein", "Volgende situatie");
        volg.type = "button"; volg.id = "btn-volgende";
        volg.addEventListener("click", function () { openSituatie(ids[nextIdx]); });
        ar.appendChild(volg);
      } else if (!vg().stopAfspraak) {
        var naarStop = el("button", "btn primair klein", "Naar STOP-afspraak");
        naarStop.type = "button"; naarStop.id = "btn-naar-stop";
        naarStop.addEventListener("click", function () { openStopAfspraak(); });
        ar.appendChild(naarStop);
      }
      var ov = el("button", "btn klein", "Overzicht");
      ov.type = "button"; ov.id = "btn-overzicht-klaar";
      ov.addEventListener("click", function () { S.scherm = "overzicht"; teken(); });
      ar.appendChild(ov);
      coach.appendChild(ar);
    }

    kKol.appendChild(coach);
    grid.appendChild(kKol);
    hoofd.appendChild(grid);

    /* Render de 3D-scene passend bij de huidige fase */
    var sceneStaat;
    if (S.fase === "klaar" || S.fase === "watGebeurt") {
      sceneStaat = sit.sceneGoed;
    } else if (S.stapIdx > 0 && sit.sceneTussen) {
      sceneStaat = sit.sceneTussen;
    } else {
      sceneStaat = Object.assign({}, sit.sceneBegin);
      if (S.gekozenFoutId !== null) {
        sceneStaat.beg = "op";
        sceneStaat.ballonBeg = "Wacht even!";
      }
    }
    window.STOPS_SCENE.render(halWrap, sceneStaat, window.innerWidth <= 680);
  }

  /* ---------- STOP-afspraak scherm ---------- */
  function openStopAfspraak() {
    stopVoorlezen();
    S.scherm = "stop";
    S.stopOrder = ["vrij", "stop", "gestopt"]; /* vaste door elkaar volgorde (voorspelbaar voor tests, niet 1-2-3) */
    S.stopKeuze = { stop: { pos: null, wie: null }, gestopt: { pos: null, wie: null }, vrij: { pos: null, wie: null } };
    S.stopFout = false;
    S.stopLadder = -1;
    S.stopKlaar = false;
    S.coach = { soort: "neutraal", label: "STOP-afspraak", tekst: "Kies voor elk woord de plek (1, 2 of 3) en wie het zegt." };
    teken();
  }

  function controleerStopAfspraak() {
    var kaarten = DATA.STOP_AFSPRAAK.kaarten;
    var allesIngevuld = kaarten.every(function (k) {
      var c = S.stopKeuze[k.id];
      return c.pos !== null && c.wie !== null;
    });
    if (!allesIngevuld) {
      S.coach = { soort: "vraag", label: "Nog niet compleet", tekst: "Kies bij alle drie de kaarten zowel een nummer (1, 2 of 3) als wie het zegt." };
      teken();
      return;
    }
    var volgordeOk = kaarten.every(function (k) { return S.stopKeuze[k.id].pos === k.positie; });
    var wieOk = kaarten.every(function (k) { return S.stopKeuze[k.id].wie === k.wie; });

    if (volgordeOk && wieOk) {
      S.stopKlaar = true;
      if (!S.stopFout) {
        vg().stopAfspraak = true;
        schrijfOpslag();
        speel("klaar");
        S.coach = { soort: "goed", label: "Badge gehaald (foutloos)", tekst: DATA.STOP_AFSPRAAK.feedbackGoed };
      } else {
        speel("goed");
        S.coach = { soort: "fout", label: "Gelukt, maar met fouten", tekst: DATA.STOP_AFSPRAAK.feedbackGoed + " Probeer het nog een keer zonder fouten voor de badge." };
      }
    } else {
      speel("fout");
      S.stopFout = true;
      S.stopLadder = Math.min(S.stopLadder + 1, 3);
      var ladder = !volgordeOk ? DATA.STOP_AFSPRAAK.ladderVolgorde : DATA.STOP_AFSPRAAK.ladderWie;
      var lbl = S.stopLadder === 0 ? "Vraag" : ("Hint " + S.stopLadder + " van 3");
      S.coach = { soort: S.stopLadder === 0 ? "fout" : "vraag", label: lbl, tekst: ladder[S.stopLadder] };
    }
    teken();
  }

  function tekenStopAfspraak(hoofd) {
    var grid = el("div", "stopgrid");
    var links = el("div", "scenekolom");
    var kop = el("div", "sitkop");
    var ico = el("div", "siticoon"); ico.innerHTML = pictogramSvg("hand"); kop.appendChild(ico);
    var tw = el("div", "sittekstwrap");
    tw.appendChild(el("div", "sitlabel", "STOP-afspraak"));
    tw.appendChild(el("div", "sittekst", "Zet «STOP», «Gestopt» en «Vrij» in de goede volgorde en kies wie het zegt."));
    kop.appendChild(tw);
    links.appendChild(kop);

    var halWrap = el("div", "halwrap"); halWrap.id = "halwrap";
    links.appendChild(halWrap);
    grid.appendChild(links);

    var rechts = el("div", "keuzekolom");
    var lijst = el("div", "stopkaarten");
    S.stopOrder.forEach(function (id) {
      var kaart = DATA.STOP_AFSPRAAK.kaarten.filter(function (k) { return k.id === id; })[0];
      var item = el("div", "stopitem");
      var ik = el("div", "stopitemkop");
      ik.appendChild(el("strong", null, kaart.woord));
      ik.appendChild(el("span", null, kaart.detail));
      item.appendChild(ik);

      var rij = el("div", "stopkeuzerij");
      [1, 2, 3].forEach(function (pos) {
        var b = el("button", "pillbtn", String(pos));
        b.type = "button";
        b.setAttribute("data-stop-pos", id + "-" + pos);
        b.setAttribute("aria-pressed", S.stopKeuze[id].pos === pos ? "true" : "false");
        b.addEventListener("click", function () {
          S.stopKeuze[id].pos = pos;
          speel("klik");
          teken();
        });
        rij.appendChild(b);
      });
      DATA.STOP_AFSPRAAK.rollen.forEach(function (rol) {
        var b = el("button", "pillbtn", rol.label);
        b.type = "button";
        b.setAttribute("data-stop-wie", id + "-" + rol.id);
        b.setAttribute("aria-pressed", S.stopKeuze[id].wie === rol.id ? "true" : "false");
        b.addEventListener("click", function () {
          S.stopKeuze[id].wie = rol.id;
          speel("klik");
          teken();
        });
        rij.appendChild(b);
      });
      item.appendChild(rij);
      lijst.appendChild(item);
    });
    rechts.appendChild(lijst);

    var coach = el("div", "coach " + S.coach.soort);
    coach.id = "coach";
    coach.setAttribute("aria-live", "polite");
    coach.appendChild(el("div", "coachlabel", S.coach.label));
    coach.appendChild(el("div", "coachtekst", S.coach.tekst));
    if (SET.docent) {
      coach.appendChild(el("div", "docentbalk", "Docent-antwoord: 1 STOP (Spotter) · 2 Gestopt (Bediener) · 3 Vrij (Begeleider)"));
    }
    var ar = el("div", "actierij");
    if (!S.stopKlaar) {
      var chk = el("button", "btn primair klein", "Controleer");
      chk.type = "button"; chk.id = "btn-stop-check";
      chk.addEventListener("click", controleerStopAfspraak);
      ar.appendChild(chk);
    } else {
      if (S.stopFout) {
        var opn = el("button", "btn klein", "Opnieuw proberen");
        opn.type = "button";
        opn.addEventListener("click", openStopAfspraak);
        ar.appendChild(opn);
      }
      if (allesKlaar()) {
        var eind = el("button", "btn primair klein", "Naar het eindscherm");
        eind.type = "button"; eind.id = "btn-naar-eind";
        eind.addEventListener("click", function () { S.scherm = "eind"; teken(); });
        ar.appendChild(eind);
      } else {
        var ov = el("button", "btn primair klein", "Naar overzicht");
        ov.type = "button";
        ov.addEventListener("click", function () { S.scherm = "overzicht"; teken(); });
        ar.appendChild(ov);
      }
    }
    coach.appendChild(ar);
    rechts.appendChild(coach);
    grid.appendChild(rechts);
    hoofd.appendChild(grid);

    var sc = S.stopKlaar
      ? { robot: "go2", go2Stand: "staan", led: "groen", spotter: "hand", beg: "duim", ballonSpotter: "1. STOP!", ballonBediener: "2. Gestopt!", ballonBeg: "3. Vrij!" }
      : { robot: "go2", go2Stand: "staan", led: "groen", spotter: "hand", beg: "rust" };
    window.STOPS_SCENE.render(halWrap, sc, window.innerWidth <= 680);
  }

  /* ---------- eindscherm ---------- */
  function tekenEind(hoofd) {
    var c = el("div", "eindkaart");
    c.appendChild(el("span", "eindbadge", "Alle situaties en STOP-afspraak foutloos · MBO niveau " + S.niveau));
    c.appendChild(el("h1", null, "Je weet wanneer je stopt."));
    c.appendChild(el("p", "lead", "Je weet wanneer je stopt. Oefen het nu echt met je duo in de les."));
    c.appendChild(el("p", "meta", "Dit is een oefening: geen toets en geen bewijs. De docent tekent het aftekenen pas af in de echte les."));
    var ar = el("div", "actierij");
    var ov = el("button", "btn navy", "Terug naar overzicht");
    ov.type = "button";
    ov.addEventListener("click", function () { S.scherm = "overzicht"; teken(); });
    ar.appendChild(ov);
    var res = el("button", "btn", "Opnieuw beginnen");
    res.type = "button";
    res.addEventListener("click", function () { S.dialoog = "reset"; teken(); });
    ar.appendChild(res);
    c.appendChild(ar);
    hoofd.appendChild(c);
  }

  /* ---------- onderbalk + dialogen ---------- */
  function maakBalk() {
    var b = el("footer", "balk");
    if (S.scherm === "situatie" || S.scherm === "stop") {
      var terug = el("button", "btn klein", "← Overzicht");
      terug.type = "button"; terug.id = "btn-terug";
      terug.addEventListener("click", function () { stopVoorlezen(); S.scherm = "overzicht"; teken(); });
      b.appendChild(terug);
    }
    var cr = el("a", "creditslink", "Credits");
    cr.href = "credits.html";
    b.appendChild(cr);
    return b;
  }

  function maakDialoog() {
    if (!S.dialoog) return null;
    var ov = el("div", "overlay");
    var d = el("div", "dialoog");
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");

    if (S.dialoog === "reset") {
      d.appendChild(el("h2", null, "Opnieuw beginnen?"));
      d.appendChild(el("p", null, "Hiermee wis je alle gehaalde badges op dit apparaat. Handig op een schoolcomputer."));
      var ar = el("div", "actierij");
      var ja = el("button", "btn primair klein", "Ja, wis voortgang");
      ja.type = "button"; ja.id = "btn-reset-ja";
      ja.addEventListener("click", function () {
        opslag = legeVoortgang();
        if (vastNiveau !== null) opslag.niveau = vastNiveau;
        else opslag.niveau = S.niveau;
        try { window.localStorage.removeItem(OPSLAG_SLEUTEL); } catch (e) {}
        S.dialoog = null;
        S.scherm = "overzicht";
        teken();
      });
      var nee = el("button", "btn klein", "Annuleren");
      nee.type = "button"; nee.id = "btn-reset-nee";
      nee.addEventListener("click", function () { S.dialoog = null; teken(); });
      ar.appendChild(ja); ar.appendChild(nee);
      d.appendChild(ar);
    } else if (S.dialoog === "woorden") {
      d.appendChild(el("h2", null, "Uitleg van woorden"));
      var ul = el("ul", "woordenlijst");
      DATA.WOORDEN.forEach(function (w) {
        var li = el("li");
        li.appendChild(el("strong", null, w.term + ": "));
        li.appendChild(document.createTextNode(w.uitleg));
        ul.appendChild(li);
      });
      d.appendChild(ul);
      var sluit = el("button", "btn navy klein", "Sluiten");
      sluit.type = "button"; sluit.id = "btn-woorden-sluit";
      sluit.addEventListener("click", function () { S.dialoog = null; teken(); });
      d.appendChild(sluit);
    }
    ov.appendChild(d);
    return ov;
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && S.dialoog) {
      S.dialoog = null;
      teken();
    }
  });

  /* ---------- hoofdrender ---------- */
  function teken() {
    var app = document.getElementById("app");
    app.innerHTML = "";
    app.appendChild(maakHeader());
    app.appendChild(el("div", "regel"));
    var hoofd = el("main");
    hoofd.id = "hoofd";
    if (S.scherm === "start") tekenStart(hoofd);
    else if (S.scherm === "overzicht") tekenOverzicht(hoofd);
    else if (S.scherm === "situatie") tekenSituatie(hoofd);
    else if (S.scherm === "stop") tekenStopAfspraak(hoofd);
    else if (S.scherm === "eind") tekenEind(hoofd);
    app.appendChild(hoofd);
    app.appendChild(maakBalk());
    var dlg = maakDialoog();
    if (dlg) app.appendChild(dlg);
  }

  window.addEventListener("resize", function () {
    if (S.scherm === "situatie" || S.scherm === "stop") teken();
  });

  window.STOPS_DEBUG = {
    getState: function () { return { scherm: S.scherm, niveau: S.niveau, vastNiveau: vastNiveau, opslagOk: opslagOk, badges: telBadges() }; },
    getAudio: function () { return { aan: GL.aan, gebruiker: GL.gebruiker, kapot: GL.kapot, gespeeld: GL.gespeeld.slice(), pogingen: GL.pogingen }; }
  };

  teken();
})();
