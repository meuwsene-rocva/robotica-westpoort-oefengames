/* Schermen-engine voor oefengames. Geen netwerk, geen opslag, geen scroll in het iframe.
   Schermtypes: intro, deel-intro, situatie, stap, tussen, reden, klaar.
   Knopnamen alleen als SETTINGS.knoppen === true én knoppenKaart[id] een niet-lege tekst heeft.
*/
(function () {
  "use strict";
  var SETTINGS = window.SETTINGS || { knoppen: false, niveau: 3, knoppenKaart: {} };
  var GAME = window.GAME;
  if (!GAME) return;

  var app = document.getElementById("app");
  var state = {
    scherm: 0,
    flow: [],
    aStreak: 0,
    bStreak: 0,
    poging: { A: 0, B: 0 },
    stapIndex: 0,
    deelFouten: 0,
    hintLevel: 0,
    gekozen: null,
    juistGekozen: false,
    opties: [],
    situatiesKlaar: {},
    redenenKlaar: {},
    deelKlaar: { A: false, B: false },
    coach: { soort: "", label: "", tekst: "" }
  };

  function knopTekst(id) {
    if (!SETTINGS.knoppen) return "";
    var kaart = SETTINGS.knoppenKaart || {};
    var t = kaart[id];
    if (typeof t !== "string") return "";
    t = t.replace(/^\s+|\s+$/g, "");
    return t;
  }

  function seedShuffle(arr, seed) {
    var a = arr.slice();
    var s = (seed + 1) * 1103515245 + 12345;
    for (var i = a.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      var j = s % (i + 1);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function deelById(id) {
    var delen = GAME.delen || [];
    for (var i = 0; i < delen.length; i++) if (delen[i].id === id) return delen[i];
    return null;
  }

  function bouwStartFlow() {
    var f = [{ type: "intro" }];
    var sits = GAME.situaties || [];
    var i, s;
    var voorA = [];
    var voorB = [];
    for (i = 0; i < sits.length; i++) {
      if (sits[i].voor === "B") voorB.push(sits[i]);
      else voorA.push(sits[i]);
    }
    for (i = 0; i < voorA.length; i++) f.push({ type: "situatie", situatie: voorA[i] });
    if (deelById("A")) {
      f.push({ type: "deel-intro", deelId: "A" });
      f.push({ type: "stap", deelId: "A" });
    }
    for (i = 0; i < voorB.length; i++) f.push({ type: "situatie", situatie: voorB[i] });
    if (deelById("B")) {
      f.push({ type: "deel-intro", deelId: "B" });
      f.push({ type: "stap", deelId: "B" });
    }
    if ((SETTINGS.niveau || 3) >= 4 && GAME.redenen && GAME.redenen.length) {
      for (i = 0; i < GAME.redenen.length; i++) f.push({ type: "reden", reden: GAME.redenen[i] });
    }
    f.push({ type: "klaar" });
    return f;
  }

  function huidige() { return state.flow[state.scherm] || null; }

  function optiesVoorStap(deel, index, poging) {
    var juist = deel.stappen[index];
    var rest = [];
    var i, st;
    for (i = 0; i < deel.stappen.length; i++) {
      if (i !== index) rest.push(deel.stappen[i]);
    }
    var af = deel.afleiders || [];
    for (i = 0; i < af.length; i++) rest.push(af[i]);
    /* voorkeur: typische te-vroege stappen */
    var voorkeur = deel.foutVoorkeur || [];
    var eerst = [];
    var later = [];
    for (i = 0; i < rest.length; i++) {
      st = rest[i];
      if (voorkeur.indexOf(st.id) !== -1 && stapNummer(deel, st.id) > index) eerst.push(st);
      else later.push(st);
    }
    var pool = eerst.concat(later);
    pool = seedShuffle(pool, poging * 20 + index + (deel.id === "B" ? 100 : 0));
    var gekozen = [juist];
    var gezien = {};
    gezien[juist.id] = true;
    for (i = 0; i < pool.length && gekozen.length < 3; i++) {
      if (!gezien[pool[i].id]) { gekozen.push(pool[i]); gezien[pool[i].id] = true; }
    }
    return seedShuffle(gekozen, poging * 7 + index + 3);
  }

  function stapNummer(deel, id) {
    for (var i = 0; i < deel.stappen.length; i++) if (deel.stappen[i].id === id) return i;
    return 99;
  }

  function feedbackVoorFouteStap(deel, gekozenId, index) {
    var fouten = deel.fouten || [];
    for (var i = 0; i < fouten.length; i++) {
      var f = fouten[i];
      if (f.gekozen === gekozenId && index < (f.alsIndexKleinerDan || 0)) return f.feedback;
    }
    return "";
  }

  function startDeel(deelId) {
    state.stapIndex = 0;
    state.deelFouten = 0;
    state.gekozen = null;
    state.juistGekozen = false;
    state.hintLevel = 0;
    state.poging[deelId] = (state.poging[deelId] || 0) + 1;
    var deel = deelById(deelId);
    state.opties = optiesVoorStap(deel, 0, state.poging[deelId]);
  }

  function el(tag, cls, tekst) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (tekst != null && tekst !== "") n.textContent = tekst;
    return n;
  }

  function knop(cls, id, tekst, disabled) {
    var b = el("button", cls, tekst);
    b.type = "button";
    b.id = id;
    if (disabled) b.disabled = true;
    return b;
  }

  function logoSvg() {
    var wrap = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    wrap.setAttribute("class", "logo");
    wrap.setAttribute("viewBox", "0 0 240 240");
    wrap.setAttribute("role", "img");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<g transform="translate(10 10)" fill="#E4002B"><path d="M0 0H149L202 53V102L133 140V54H0Z"/><path d="M0 78H60V220H0Z"/><path d="M70 80L212 220H128L70 162Z"/></g>';
    return wrap;
  }

  function tekenCoach() {
    var c = document.getElementById("coach");
    if (!c) return;
    var m = state.coach || {};
    c.className = m.soort || "";
    c.innerHTML = "";
    if (m.label) c.appendChild(el("span", "label", m.label));
    c.appendChild(document.createTextNode(m.tekst || ""));
  }
  function setCoach(soort, label, tekst) {
    state.coach = { soort: soort || "", label: label || "", tekst: tekst || "" };
    tekenCoach();
  }

  function schermKlaar() {
    var h = huidige();
    if (!h) return false;
    if (h.type === "intro" || h.type === "deel-intro" || h.type === "tussen") return true;
    if (h.type === "klaar") return true;
    if (h.type === "stap") return state.juistGekozen;
    if (h.type === "situatie") return !!state.situatiesKlaar[h.situatie.id];
    if (h.type === "reden") return !!state.redenenKlaar[h.reden.id];
    return false;
  }

  function criteriumGehaald() {
    var needA = !!deelById("A");
    var needB = !!deelById("B");
    if (needA && !state.deelKlaar.A) return false;
    if (needB && !state.deelKlaar.B) return false;
    var sits = GAME.situaties || [];
    for (var i = 0; i < sits.length; i++) {
      if (!state.situatiesKlaar[sits[i].id]) return false;
    }
    if ((SETTINGS.niveau || 3) >= 4) {
      var r = GAME.redenen || [];
      for (i = 0; i < r.length; i++) if (!state.redenenKlaar[r[i].id]) return false;
    }
    return true;
  }

  function render() {
    var h = huidige();
    app.innerHTML = "";
    var header = el("header");
    header.appendChild(logoSvg());
    var merk = el("div", "merk");
    merk.appendChild(el("strong", "", "Robotica Westpoort"));
    merk.appendChild(el("span", "", "Begrijpen. Bedienen. Verbeteren."));
    header.appendChild(merk);
    header.appendChild(el("div", "versie", GAME.version || "v0"));
    app.appendChild(header);
    app.appendChild(el("div", "regel"));
    var hoofd = el("div");
    hoofd.id = "hoofd";
    app.appendChild(hoofd);
    var coach = el("div");
    coach.id = "coach";
    coach.setAttribute("role", "status");
    coach.setAttribute("aria-live", "polite");
    app.appendChild(coach);
    var balk = el("div", "balk");
    balk.id = "balk";
    app.appendChild(balk);
    var foot = el("footer");
    if (GAME.toonBron && GAME.bron) foot.appendChild(el("p", "", GAME.bron));
    if (foot.childNodes.length) app.appendChild(foot);

    if (!h) return;
    if (h.type === "intro") renderIntro(hoofd, balk);
    else if (h.type === "deel-intro") renderDeelIntro(hoofd, balk, h);
    else if (h.type === "stap") renderStap(hoofd, balk, h);
    else if (h.type === "situatie") renderKeuze(hoofd, balk, h.situatie, "situatie");
    else if (h.type === "reden") renderKeuze(hoofd, balk, h.reden, "reden");
    else if (h.type === "tussen") renderTussen(hoofd, balk, h);
    else if (h.type === "klaar") renderKlaar(hoofd, balk);
    tekenCoach();
  }

  function nav(balk, startLabel) {
    var terug = knop("sec", "btn-terug", "Terug", state.scherm === 0);
    terug.addEventListener("click", gaTerug);
    balk.appendChild(terug);
    var tip = knop("sec", "btn-tip", "Ik wil een tip", false);
    tip.addEventListener("click", geefTip);
    balk.appendChild(tip);
    var volg = knop("actie", "btn-volgende", startLabel || "Volgende", !schermKlaar());
    volg.addEventListener("click", gaVolgende);
    balk.appendChild(volg);
  }

  function renderIntro(hoofd) {
    hoofd.appendChild(el("h1", "", GAME.title));
    hoofd.appendChild(el("p", "lead", GAME.intro || ""));
    hoofd.appendChild(el("p", "lead", "Leerdoel. " + (GAME.leerdoel || "")));
    hoofd.appendChild(el("p", "meta", "AI-werkmodel: " + (GAME.fase || "") + " · Niveau " + (SETTINGS.niveau || 3) + ". Formatief: geen cijfer, poort of tijdsdruk."));
    if (GAME.schoolregel) {
      var b = el("div", "box");
      b.appendChild(el("strong", "", "Schoolregel. "));
      b.appendChild(document.createTextNode(GAME.schoolregel));
      hoofd.appendChild(b);
    }
    setCoach("", "", "Dit is een oefening. Je mag fouten maken. Er is geen echte robot verbonden.");
    var balk = document.getElementById("balk");
    var start = knop("actie", "btn-volgende", "Start de oefening", false);
    start.addEventListener("click", gaVolgende);
    balk.appendChild(start);
  }

  function renderDeelIntro(hoofd, balk, h) {
    var deel = deelById(h.deelId);
    hoofd.appendChild(el("h1", "", deel.titel));
    hoofd.appendChild(el("p", "lead", deel.uitleg || "Zet de stappen in de juiste volgorde."));
    var nodig = deel.slaagAantal || 2;
    var streak = h.deelId === "B" ? state.bStreak : state.aStreak;
    hoofd.appendChild(el("p", "meta", "Dit deel is gelukt als je de volgorde " + nodig + " keer achter elkaar zonder fout zet. (Nu " + streak + " keer foutloos.)"));
    setCoach("", "", "Kies steeds de volgende stap. Stappen die te vroeg komen, laat je staan.");
    nav(balk);
  }

  function renderStap(hoofd, balk, h) {
    var deel = deelById(h.deelId);
    var n = deel.stappen.length;
    var i = state.stapIndex;
    hoofd.appendChild(el("p", "voortgang", deel.titel + " · stap " + (i + 1) + " van " + n));
    hoofd.appendChild(el("p", "vraag", "Wat is de volgende stap?"));
    if (!state.opties || !state.opties.length) {
      state.opties = optiesVoorStap(deel, i, state.poging[h.deelId]);
    }
    var lijst = el("div", "keuzes");
    state.opties.forEach(function (opt) {
      var btn = el("button", "keuze");
      btn.type = "button";
      btn.setAttribute("data-id", opt.id);
      var kn = knopTekst(opt.id);
      var label = opt.label + (kn ? " (" + kn + ")" : "");
      if (state.gekozen === opt.id) {
        if (state.juistGekozen) {
          btn.classList.add("goed");
          btn.appendChild(el("span", "status", "Goed"));
        } else {
          btn.classList.add("fout");
          btn.appendChild(el("span", "status", "Fout"));
        }
        btn.setAttribute("aria-disabled", "true");
      }
      btn.appendChild(document.createTextNode(label));
      if (!state.juistGekozen) btn.addEventListener("click", function () { kiesStap(opt.id); });
      lijst.appendChild(btn);
    });
    hoofd.appendChild(lijst);
    if (!state.gekozen) setCoach("", "", "Kies de volgende stap. Er is geen tijdslimiet.");
    nav(balk);
    var tipBtn = document.getElementById("btn-tip");
    if (tipBtn) tipBtn.disabled = state.hintLevel >= 4;
  }

  function renderKeuze(hoofd, balk, item, soort) {
    hoofd.appendChild(el("p", "voortgang", soort === "reden" ? "Waarom?" : "Stop en denk"));
    hoofd.appendChild(el("p", "vraag", item.vraag));
    var lijst = el("div", "keuzes");
    var klaarMap = soort === "reden" ? state.redenenKlaar : state.situatiesKlaar;
    var klaar = !!klaarMap[item.id];
    (item.opties || []).forEach(function (opt) {
      var btn = el("button", "keuze");
      btn.type = "button";
      btn.setAttribute("data-id", opt.id);
      if (state.gekozen === opt.id || (klaar && opt.id === item.juist)) {
        if (opt.id === item.juist && (klaar || state.gekozen === opt.id)) {
          btn.classList.add("goed");
          btn.appendChild(el("span", "status", "Goed"));
        } else if (state.gekozen === opt.id) {
          btn.classList.add("fout");
          btn.appendChild(el("span", "status", "Fout"));
        }
      }
      btn.appendChild(document.createTextNode(opt.label));
      if (!klaar) btn.addEventListener("click", function () { kiesKeuze(item, opt.id, soort); });
      lijst.appendChild(btn);
    });
    hoofd.appendChild(lijst);
    if (!state.gekozen) setCoach("", "", "Kies het antwoord dat het beste past.");
    nav(balk);
  }

  function renderTussen(hoofd, balk, h) {
    hoofd.appendChild(el("h1", "", h.titel || "Ga verder"));
    hoofd.appendChild(el("p", "lead", h.tekst || ""));
    setCoach("ok", "", h.coach || "");
    nav(balk);
  }

  function renderKlaar(hoofd, balk) {
    var ok = criteriumGehaald();
    hoofd.appendChild(el("h1", "", ok ? "Gelukt" : "Nog een keer"));
    if (ok) {
      hoofd.appendChild(el("p", "lead", GAME.slaagTekst || "Klaar. Vraag je docent of je verder mag."));
      setCoach("ok", "Klaar", "Je hebt de oefening foutloos afgerond. De docent zegt of je met de echte robot mag beginnen.");
    } else {
      hoofd.appendChild(el("p", "lead", "Je bent aan het einde, maar het slaagcriterium is nog niet gehaald. Speel de delen nog eens, tot twee keer achter elkaar zonder fout."));
      setCoach("", "", "Geen cijfer. Je mag altijd opnieuw oefenen.");
    }
    var opnieuw = knop("actie", "btn-opnieuw", "Opnieuw", false);
    opnieuw.addEventListener("click", resetSpel);
    balk.appendChild(opnieuw);
  }

  function kiesStap(id) {
    var h = huidige();
    if (!h || h.type !== "stap" || state.juistGekozen) return;
    var deel = deelById(h.deelId);
    var juist = deel.stappen[state.stapIndex];
    state.gekozen = id;
    if (id === juist.id) {
      state.juistGekozen = true;
      setCoach("ok", "Goed", "Dat is de volgende stap.");
    } else {
      state.juistGekozen = false;
      state.deelFouten += 1;
      var fb = feedbackVoorFouteStap(deel, id, state.stapIndex);
      if (fb) setCoach("fout", "Fout", fb);
      else {
        if (state.hintLevel < 1) state.hintLevel = 1;
        setCoach("vraag", "Vraag om over na te denken", "Die stap komt nu niet. " + (deel.firstQuestion || "Welke stap hoort hier als volgende?"));
      }
    }
    render();
  }

  function kiesKeuze(item, id, soort) {
    if ((soort === "situatie" && state.situatiesKlaar[item.id]) || (soort === "reden" && state.redenenKlaar[item.id])) return;
    state.gekozen = id;
    if (id === item.juist) {
      if (soort === "situatie") state.situatiesKlaar[item.id] = true;
      else state.redenenKlaar[item.id] = true;
      setCoach("ok", "Goed", item.goed || "Dat klopt.");
    } else {
      var fb = "";
      var opties = item.opties || [];
      for (var i = 0; i < opties.length; i++) if (opties[i].id === id && opties[i].feedback) fb = opties[i].feedback;
      setCoach("fout", "Fout", fb || item.fout || "Dat is niet het goede antwoord. Probeer het nog eens.");
    }
    render();
  }

  function sluitDeelAf(deelId) {
    var deel = deelById(deelId);
    var nodig = deel.slaagAantal || 2;
    var schoon = state.deelFouten === 0;
    if (schoon) {
      if (deelId === "A") state.aStreak += 1; else state.bStreak += 1;
    } else {
      if (deelId === "A") state.aStreak = 0; else state.bStreak = 0;
    }
    var streak = deelId === "A" ? state.aStreak : state.bStreak;
    if (streak >= nodig) {
      state.deelKlaar[deelId] = true;
      return { type: "tussen", titel: "Deel " + deelId + " is gelukt", tekst: "Je hebt dit deel " + nodig + " keer achter elkaar zonder fout gedaan.", coach: "Ga verder met Volgende." };
    }
    return {
      type: "tussen",
      titel: schoon ? "Eén keer foutloos" : "Nog een keer",
      tekst: schoon
        ? "Dat ging zonder fout. Doe dit deel nog een keer."
        : "In deze ronde zat een fout. Doe dit deel opnieuw, tot het twee keer achter elkaar zonder fout lukt.",
      coach: "Geen cijfer. Opnieuw proberen mag altijd.",
      herhaalDeel: deelId
    };
  }

  function gaVolgende() {
    var h = huidige();
    if (!h) return;
    if (h.type === "intro") {
      state.scherm += 1;
      var n = huidige();
      if (n && n.type === "stap") startDeel(n.deelId);
      state.gekozen = null;
      render();
      return;
    }
    if (!schermKlaar()) return;
    if (h.type === "deel-intro") {
      startDeel(h.deelId);
      state.scherm += 1;
      state.gekozen = null;
      state.juistGekozen = false;
      render();
      return;
    }
    if (h.type === "stap") {
      var deel = deelById(h.deelId);
      if (state.stapIndex < deel.stappen.length - 1) {
        state.stapIndex += 1;
        state.gekozen = null;
        state.juistGekozen = false;
        state.opties = optiesVoorStap(deel, state.stapIndex, state.poging[h.deelId]);
        render();
        return;
      }
      var tussen = sluitDeelAf(h.deelId);
      state.flow.splice(state.scherm + 1, 0, tussen);
      if (tussen.herhaalDeel) {
        state.flow.splice(state.scherm + 2, 0, { type: "deel-intro", deelId: tussen.herhaalDeel }, { type: "stap", deelId: tussen.herhaalDeel });
      }
      state.scherm += 1;
      state.gekozen = null;
      state.juistGekozen = false;
      render();
      return;
    }
    if (h.type === "tussen" || h.type === "situatie" || h.type === "reden") {
      state.scherm += 1;
      state.gekozen = null;
      state.juistGekozen = false;
      var nx = huidige();
      if (nx && nx.type === "stap") startDeel(nx.deelId);
      render();
    }
  }

  function gaTerug() {
    if (state.scherm === 0) return;
    var h = huidige();
    if (h && h.type === "stap" && state.stapIndex > 0) {
      state.stapIndex -= 1;
      state.gekozen = null;
      state.juistGekozen = false;
      var deel = deelById(h.deelId);
      state.opties = optiesVoorStap(deel, state.stapIndex, state.poging[h.deelId]);
      render();
      return;
    }
    state.scherm -= 1;
    state.gekozen = null;
    state.juistGekozen = false;
    var prev = huidige();
    if (prev && prev.type === "stap") {
      /* terug naar een deel: toon de laatste stap van die poging alleen als we middenin zaten; bij deel-intro blijft intro */
    }
    render();
  }

  function geefTip() {
    var h = huidige();
    if (!h || h.type === "intro" || h.type === "klaar") return;
    var deel = h.deelId ? deelById(h.deelId) : (GAME.delen && GAME.delen[0]);
    var q = (deel && deel.firstQuestion) || GAME.firstQuestion || "Wat moet eerst kloppen, voordat je verdergaat?";
    var hints = (deel && deel.hints) || GAME.hints || [];
    if (state.hintLevel < 1) {
      state.hintLevel = 1;
      setCoach("vraag", "Vraag om over na te denken", q);
    } else if (state.hintLevel < 4) {
      state.hintLevel += 1;
      var nr = state.hintLevel - 1;
      var tekst = hints[nr - 1] || hints[hints.length - 1] || q;
      setCoach("hint", "Tip " + nr + " van 3", tekst);
    }
    var tipBtn = document.getElementById("btn-tip");
    if (tipBtn) tipBtn.disabled = state.hintLevel >= 4;
  }

  function resetSpel() {
    state = {
      scherm: 0, flow: bouwStartFlow(), aStreak: 0, bStreak: 0,
      poging: { A: 0, B: 0 }, stapIndex: 0, deelFouten: 0, hintLevel: 0,
      gekozen: null, juistGekozen: false, opties: [],
      situatiesKlaar: {}, redenenKlaar: {}, deelKlaar: { A: false, B: false },
      coach: { soort: "", label: "", tekst: "" }
    };
    render();
  }

  window.__OEFENGAME__ = {
    getState: function () {
      var h = huidige() || {};
      return {
        type: h.type || null,
        deelId: h.deelId || null,
        stapIndex: state.stapIndex,
        gekozen: state.gekozen,
        juistGekozen: state.juistGekozen,
        hintLevel: state.hintLevel,
        aStreak: state.aStreak,
        bStreak: state.bStreak,
        deelKlaar: { A: state.deelKlaar.A, B: state.deelKlaar.B },
        slaag: criteriumGehaald(),
        opties: state.opties.map(function (o) { return o.id; }),
        scherm: state.scherm,
        version: GAME.version,
        id: GAME.id
      };
    },
    huidigeJuistId: function () {
      var h = huidige();
      if (!h) return null;
      if (h.type === "stap") return deelById(h.deelId).stappen[state.stapIndex].id;
      if (h.type === "situatie") return h.situatie.juist;
      if (h.type === "reden") return h.reden.juist;
      return null;
    },
    kies: function (id) {
      var h = huidige();
      if (!h) return;
      if (h.type === "stap") kiesStap(id);
      else if (h.type === "situatie") kiesKeuze(h.situatie, id, "situatie");
      else if (h.type === "reden") kiesKeuze(h.reden, id, "reden");
    },
    volgende: gaVolgende,
    terug: gaTerug,
    tip: geefTip,
    reset: resetSpel
  };

  resetSpel();
})();
