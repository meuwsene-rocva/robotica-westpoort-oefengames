/* OG-01 v0.7 · Hal-illustratie (inline SVG + lokale WebP-renders, geen netwerk, geen WebGL in de browser).
   v0.7 (Erik 1-12-2026 03:16 «alle objecten in de game 3d objecten»): hal, accu, afstandsbediening, telefoon,
   begeleider, medestudent, tafel, tas en lader zijn nu ook 3D-renders (eigen procedurele modellen,
   tools/render-props/, three.js alleen tijdens de build, zelfde camera en licht als de Go2).
   Gebaren van mensen = wisselen tussen renders. LED's, zone, labels en schaduwen blijven SVG.
   v0.7 (Kennisbank 5-12-2026 10:51): accuschacht aan de linkerflank (vanuit de robot). Renders
   opnieuw gemaakt met camera az=158: kop links in beeld, linkerflank naar de kijker (zoals UM V4.3
   blz. 3, 7, 8 en de schoolfoto «02»). Schema «Linkerzijde (schema)»: één inschuifrichting, knop boven, klik + gesp.
   Twee indelingen: «breed» (≥ 600 px) en «smal» (telefoon, ingezoomd en hoger).
   Go2: realistische renders (img/go2_*.webp) van het officiële Go2-model, gemaakt op de box met
   tools/go2_frames.py (MuJoCo-houdingen) + tools/render-go2/ (three.js, alleen tijdens de build).
   Model/meshes: mujoco_menagerie unitree_go2 en unitree_ros go2_description,
   BSD 3-Clause, Copyright (c) 2016-2022 HangZhou YuShu TECHNOLOGY CO.,LTD. ("Unitree Robotics").
   Zie CREDITS.txt en licenties/ in deze map. Geen goedkeuring of steun van Unitree Robotics.
   Houdingen: liggen en staan = unitree_sdk2 go2_stand_example (_targetPos_1/_targetPos_2);
   t12…t87 (incl. opstaan = 50 %) = interpolatie (eigen afleiding); scheef = eigen didactische houding.
   Accu en afstandsbediening: eigen tekening naar de schetsen van de Engineer (geen productfoto's).
   Geen rood licht als «fout»-signaal: rood knipperen hoort alleen bij de echte kop-LED (scenario «Vrijdagmiddag»).
*/
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var H = { snel: false };
  function dur(n) { return H.snel ? 0 : (reduced ? 0 : n); }

  var LAYOUTS = {
    breed: { vb: [0, 0, 400, 220], vloer: 108, zone: [160, 172, 124, 36], go2: [160, 176, 1.0], accu: [268, 194, 1.0], tas: [80, 186, 1.0],
      beg: [334, 200, 1.0], tafel: [72, 136, 1.0], lader: [384, 124, 0.9], persoonVan: -40, persoon: [96, 198, 0.95], helper: [24, 204, 0.95],
      bord: [292, 20], ramen: [[132, 14, 64, 56], [206, 14, 64, 56]], lampen: [104, 262], schema: [172, 4, 0.90] },
    smal: { vb: [0, 0, 300, 290], vloer: 104, zone: [134, 222, 122, 44], go2: [125, 230, 1.3], accu: [262, 258, 1.2], tas: [44, 246, 1.2],
      beg: [262, 198, 1.12], tafel: [86, 150, 1.15], lader: [176, 126, 1.0], persoonVan: -50, persoon: [62, 258, 1.1], helper: [32, 200, 1.05],
      bord: [16, 14], ramen: [[178, 14, 108, 54]], lampen: [84, 220], schema: [170, 12, 0.90] }
  };

  /* ---------- tekenhulpjes ---------- */
  function tag(x, y, tekst, id) {
    var smal = H.layout === "smal", w = Math.round(tekst.length * (smal ? 6.9 : 5.9) + 12), hh = smal ? 17 : 15;
    return '<g class="tag"' + (id ? ' id="' + id + '"' : "") + ' transform="translate(' + x + " " + y + ')">' +
      '<rect x="' + (-w / 2) + '" y="' + (-hh / 2 - 0.5) + '" width="' + w + '" height="' + hh + '" rx="' + (hh / 2) + '" fill="#fff" fill-opacity=".94" stroke="#36404D" stroke-width=".8"/>' +
      '<text x="0" y="' + (smal ? 3.5 : 3) + '" text-anchor="middle" class="taglabel">' + tekst + "</text></g>";
  }
  function schaduw(rx, ry) { return '<ellipse cx="0" cy="0" rx="' + rx + '" ry="' + ry + '" fill="url(#gSchaduw)"/>'; }

  /* 3D-renders van objecten en mensen: positie in game-eenheden t.o.v. het vloerpunt (zie img/props-meta). */
  var PM = {"accu":{"x":-15.37,"y":-17.23,"w":30.75,"h":21.25,"pts":{"led0":[-9.01,-3.05],"led1":[-7.12,-2.89],"led2":[-5.23,-2.73],"led3":[-3.34,-2.57],"knop":[-3.88,-11.97],"top":[0.0,-13.3]}},"remote":{"x":-24.75,"y":-18.67,"w":46.5,"h":22.12,"pts":{"rled0":[-5.7,-8.88],"rled1":[-3.03,-8.66]}},"telefoon":{"x":-6.37,"y":-27.31,"w":15.38,"h":28.5},"tafel":{"x":-38.25,"y":-47.94,"w":76.5,"h":54.0,"pts":{"blad":[0.0,-41.63]}},"tas":{"x":-10.75,"y":-31.4,"w":21.5,"h":32.88},"lader":{"x":-15.5,"y":-14.49,"w":46.25,"h":20.88},"beg":{"x":-30.75,"y":-100.07,"w":43.62,"h":109.88},"pers":{"x":-17.25,"y":-94.7,"w":36.62,"h":98.0},"help":{"x":-17.25,"y":-97.7,"w":48.5,"h":107.5},"hal_breed":{"x":-200,"y":-110,"w":800,"h":510},"hal_smal":{"x":-150,"y":-130,"w":600,"h":590}};
  var MENS = { b: { naam: "beg", frames: ["rust", "op", "duim", "zwaai1", "zwaai2"] },
    p: { naam: "pers", frames: ["rust", "stap1", "stap2"] }, h: { naam: "help", frames: ["rust", "zwaai1", "stap1", "stap2"] } };
  function plaatje(naam, id, cls, zicht) {
    var r = PM[naam.split("_")[0]];
    return '<image' + (id ? ' id="' + id + '"' : "") + (cls ? ' class="' + cls + '"' : "") + ' href="img/' + naam + '.webp" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" preserveAspectRatio="none"' + (zicht === false ? ' opacity="0"' : "") + "/>";
  }
  function mens(wie) {
    // oorsprong = tussen de voeten. Hoogte ≈ 100 (incl. haar).
    var M = MENS[wie], s = schaduw(22, 5);
    M.frames.forEach(function (f, i) { s += plaatje(M.naam + "_" + f, wie + "f-" + f, "mensframe", i === 0); });
    return s;
  }
  function mensFrame(wie, f) {
    var M = MENS[wie]; if (!M) return;
    M.frames.forEach(function (x) { var n = document.getElementById(wie + "f-" + x); if (n) n.setAttribute("opacity", x === f ? "1" : "0"); });
    H["frame_" + wie] = f;
  }

  /* Go2-frames: vaste orthografische camera, 3/4-aanzicht, kop links, linkerflank naar de kijker (az=158).
     Eenheden: 10 renderpixels = 1 eenheid; (0,0) = vloerpunt onder het midden van de romp. */
  var BEELD = { x: -70.0, y: -67.9, w: 140.0, h: 78.7 };
  var FRAMES = ["liggen", "t12", "t25", "t37", "opstaan", "t62", "t75", "t87", "staan", "scheef"];
  var ANKER = { // kop-LED, rompmidden en accuschacht (linkerflank) per frame
    liggen: { led: [-48.0, -15.7], base: [-1.4, -18.8], slot: [1.9, -18.4] },
    t12: { led: [-48.0, -20.7], base: [-1.4, -23.8], slot: [1.9, -23.4] },
    t25: { led: [-48.0, -25.5], base: [-1.4, -28.7], slot: [1.9, -28.3] },
    t37: { led: [-48.0, -30.2], base: [-1.4, -33.4], slot: [1.9, -32.9] },
    opstaan: { led: [-48.0, -34.6], base: [-1.4, -37.8], slot: [1.9, -37.4] },
    t62: { led: [-48.0, -38.9], base: [-1.4, -42.0], slot: [1.9, -41.6] },
    t75: { led: [-48.0, -42.8], base: [-1.4, -46.0], slot: [1.9, -45.6] },
    t87: { led: [-48.0, -46.4], base: [-1.4, -49.6], slot: [1.9, -49.2] },
    staan: { led: [-48.0, -49.8], base: [-1.4, -52.9], slot: [1.9, -52.5] },
    scheef: { led: [-48.0, -16.4], base: [-1.4, -23.0], slot: [1.2, -25.5] }
  };

  function go2Svg() {
    var s = '<g id="go2schaduw"><ellipse cx="-2" cy="1" rx="64" ry="9" fill="url(#gSchaduw)"/><ellipse cx="-4" cy="0" rx="40" ry="4.5" fill="url(#gSchaduw)" opacity=".8"/></g>';
    s += '<g id="go2lijf">';
    // klikvlak (onzichtbaar) zodat de hele robot aanklikbaar is
    s += '<path class="go2hit" d="M66 6 L66 -40 L30 -66 L-60 -66 L-70 -30 L-70 8 Z" fill="#fff" fill-opacity="0"/>';
    FRAMES.forEach(function (f) {
      s += '<image id="go2f-' + f + '" class="go2frame" href="img/go2_' + f + '.webp" x="' + BEELD.x + '" y="' + BEELD.y + '" width="' + BEELD.w + '" height="' + BEELD.h + '" preserveAspectRatio="none" opacity="0"/>';
    });
    s += '<g id="ledgroep"><circle id="ledglow" cx="0" cy="0" r="6" opacity="0"/><circle id="led" class="uit" cx="0" cy="0" r="2.3" stroke="#11161C" stroke-width=".6"/></g>';
    s += '<g id="accuinslot" opacity="0"><rect x="-9" y="-6" width="18" height="11" rx="1.4" fill="#D8DCE1" stroke="#4A4D52" stroke-width=".5"/>' +
      '<rect x="-7" y="-5" width="4.5" height="3.2" rx=".6" fill="#8E949B"/><rect x="2.5" y="-5" width="4.5" height="3.2" rx=".6" fill="#8E949B"/>' +
      '<rect x="-3.5" y="1.2" width="7" height="2.2" rx=".6" fill="#2B3038"/></g>';
    s += "</g>";
    s += '<g id="klik" opacity="0"><rect x="-22" y="-16" width="44" height="16" rx="8" fill="#fff" stroke="#36404D" stroke-width=".8"/><text x="0" y="-4.5" text-anchor="middle" class="bubbeltekst">klik!</text></g>';
    return s;
  }

  function accuSvg() {
    // Go2-accu (eigen 3D-model naar de schets van de Engineer en Go2-UM V4.3): blok met handvatten,
    // vier niveau-LED's (#accubalk, SVG over de render) en de knop bovenop.
    return '<ellipse cx="1" cy="1" rx="17" ry="3.4" fill="url(#gSchaduw)"/><g id="accuvorm">' + plaatje("accu") + '<g id="accubalk"></g></g>' +
      '<g id="accugetal" opacity="0"><rect x="-17" y="-36" width="34" height="15" rx="7.5" fill="#fff" stroke="#36404D" stroke-width=".8"/><text id="accutekst" x="0" y="-25" text-anchor="middle" class="taglabel"></text></g>';
  }
  function tafelSvg() { return '<ellipse cx="0" cy="1" rx="40" ry="6" fill="url(#gSchaduw)"/>' + plaatje("tafel"); }
  function remoteSvg() {
    // Afstandsbediening (eigen 3D-model naar de schets van de Engineer): twee grepen, sticks, schouderknoppen
    // en twee signaallampjes (SVG, zodat ze kunnen oplichten). Bewust zonder knopnamen.
    var p = PM.remote.pts;
    return plaatje("remote") + '<circle id="rled" cx="' + p.rled0[0] + '" cy="' + p.rled0[1] + '" r="1.2" fill="#8A96A3" stroke="#1C2026" stroke-width=".3"/>' +
      '<circle id="rled2" cx="' + p.rled1[0] + '" cy="' + p.rled1[1] + '" r="1.2" fill="#8A96A3" stroke="#1C2026" stroke-width=".3"/>';
  }
  function telefoonSvg() { return plaatje("telefoon"); }
  function laderSvg() { return '<ellipse cx="2" cy="1" rx="18" ry="3" fill="url(#gSchaduw)"/>' + plaatje("lader"); }
  function tasSvg() {
    return '<ellipse cx="0" cy="1" rx="13" ry="3" fill="url(#gSchaduw)"/>' + plaatje("tas") +
      '<rect id="tasring" x="-15" y="-36" width="30" height="40" rx="6" fill="none"/>';
  }
  /* Accu erin (Kennisbank 5-12-2026 10:51): schacht in de linkerflank, knop boven, klik + gesp.
     Schema: kop links, linkerflank naar de kijker, één inschuifrichting (geen pijlen aan beide kanten). */
  function schemaSvg(L) {
    var c = L.schema;
    return '<g id="accuschema" opacity="0" transform="translate(' + c[0] + " " + c[1] + ") scale(" + c[2] + ')">' +
      '<rect x="0" y="0" width="132" height="86" rx="6" fill="#fff" fill-opacity=".97" stroke="#36404D" stroke-width=".9"/>' +
      '<text x="66" y="11" text-anchor="middle" class="schematitel">Linkerzijde (schema)</text>' +
      '<ellipse cx="22" cy="36" rx="12" ry="9" fill="#C5CCD4" stroke="#36404D" stroke-width=".7"/>' +
      '<rect x="28" y="24" width="78" height="22" rx="6" fill="#D5DAE0" stroke="#36404D" stroke-width=".8"/>' +
      '<path d="M18 42 q-2 10 6 14 M96 42 q4 10 -2 14" fill="none" stroke="#36404D" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="50" y="28" width="36" height="14" rx="1.5" fill="#36404D"/>' +
      '<g id="schemapijlen" fill="none" stroke="#1F2A3A" stroke-width="1.4"><path d="M68 68 V56 M64 60 L68 56 L72 60"/></g>' +
      '<g id="schemaaccu" opacity="0"><rect x="52" y="29.5" width="32" height="11" rx="1.4" fill="#E4E6E9" stroke="#4A4D52" stroke-width=".6"/>' +
      '<rect x="64" y="26.6" width="8" height="3.4" rx="1.2" fill="#1F2A3A"/></g>' +
      '<g id="schemagesp" transform="translate(68 49)"><rect x="-8" y="-1" width="16" height="3" rx="1.2" fill="#36404D" id="gespbalk" transform="rotate(-28 -8 0)"/></g>' +
      '<text x="66" y="81" text-anchor="middle" class="schemaklein" id="schematekst">Links in de romp, knop boven</text>' +
      "</g>";
  }

  function achtergrond(L) {
    // 3D-render van de hal (img/hal_*.webp); daaronder vlakke kleuren als terugval buiten het beeld.
    var v = L.vloer, r = PM["hal_" + H.layout];
    return '<rect x="-800" y="-800" width="2000" height="' + (800 + v) + '" fill="#D9DEE4"/>' +
      '<rect x="-800" y="' + v + '" width="2000" height="1200" fill="#C3CBD4"/>' +
      '<image id="halbeeld" href="img/hal_' + H.layout + '.webp" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" preserveAspectRatio="none"/>';
  }

  function zoneSvg(L) {
    var z = L.zone;
    return '<g class="obj" data-obj="zone" id="zoneobj"><ellipse class="sel" cx="' + z[0] + '" cy="' + z[1] + '" rx="' + (z[2] + 6) + '" ry="' + (z[3] + 5) + '"/>' +
      '<ellipse id="zonevlak" cx="' + z[0] + '" cy="' + z[1] + '" rx="' + z[2] + '" ry="' + z[3] + '" fill="#E4002B" fill-opacity=".10"/>' +
      '<ellipse cx="' + z[0] + '" cy="' + z[1] + '" rx="' + z[2] + '" ry="' + z[3] + '" fill="none" stroke="#E4002B" stroke-width="3" stroke-dasharray="10 6"/>' +
      '<ellipse cx="' + z[0] + '" cy="' + z[1] + '" rx="' + (z[2] - 6) + '" ry="' + (z[3] - 3) + '" fill="none" stroke="#E4002B" stroke-opacity=".45" stroke-width="1"/>' +
      '<g transform="translate(' + (z[0] - z[2] + 16) + " " + (z[1] + 4) + ') scale(1 .45)"><path d="M0 0 H40" stroke="#1F2A3A" stroke-width="2"/><path d="M0 -5 V5 M40 -5 V5" stroke="#1F2A3A" stroke-width="2"/></g>' +
      '<text x="' + (z[0] - z[2] + 36) + '" y="' + (z[1] + 14) + '" text-anchor="middle" class="vloertekst">2 m</text>' +
      tag(z[0] - z[2] * (H.layout === "smal" ? 0.6 : 0.4), z[1] + z[3] * 0.8 + 6, "Rode zone") + "</g>";
  }

  function obj(id, pos, inhoud, sel, label, extra) {
    return '<g class="obj" data-obj="' + id + '" id="obj-' + id + '-svg" transform="translate(' + pos[0] + " " + pos[1] + ") scale(" + pos[2] + ')">' +
      '<rect class="sel" x="' + sel[0] + '" y="' + sel[1] + '" width="' + sel[2] + '" height="' + sel[3] + '" rx="8"/>' + inhoud + (label ? tag(label[0], label[1], label[2]) : "") + (extra || "") + "</g>";
  }

  function bouw(container, layout) {
    var L = LAYOUTS[layout];
    H.L = L; H.layout = layout;
    var s = '<svg viewBox="' + L.vb.join(" ") + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">';
    s += "<defs>" +
      '<radialGradient id="gSchaduw"><stop offset="0" stop-color="#1B2230" stop-opacity=".38"/><stop offset="1" stop-color="#1B2230" stop-opacity="0"/></radialGradient>' +
      "</defs>";
    s += achtergrond(L);
    s += obj("lader", L.lader, laderSvg(), [-17, -16, 48, 22], null).replace('class="obj" data-obj="lader"', 'class="decor"');
    s += zoneSvg(L);
    s += '<g id="tas" display="none" transform="translate(' + L.tas[0] + " " + L.tas[1] + ") scale(" + L.tas[2] + ')">' + tasSvg() + "</g>";
    var t = L.tafel;
    s += '<g transform="translate(' + t[0] + " " + t[1] + ") scale(" + t[2] + ')">' + tafelSvg() + "</g>";
    var blad = t[1] + PM.tafel.pts.blad[1] * t[2];
    s += obj("remote", [t[0] - 13 * t[2], blad, t[2]], remoteSvg() + '<g id="piep" opacity="0"><path d="M22 -16 q5 4 0 8 M27 -19 q8 7 0 14" stroke="#36404D" stroke-width="1.4" fill="none"/>' +
      '<rect x="-30" y="-38" width="60" height="14" rx="7" fill="#fff" stroke="#36404D" stroke-width=".8"/><text x="0" y="-28" text-anchor="middle" class="taglabel">piep piep piep</text></g>',
      [-25, -19, 47, 23], [H.layout === "smal" ? 8 : 0, -26, "Afstandsbediening"]);
    s += obj("app", [t[0] + 22 * t[2], blad, t[2]], telefoonSvg(), [-8, -28, 18, 30], H.layout === "smal" ? [6, 12, "Go App"] : [27, -10, "Go App"]);
    s += obj("accu", L.accu, accuSvg(), [-17, -19, 34, 23], [0, 12, "Accu"]);
    var g = L.go2;
    s += '<g class="obj" data-obj="go2" id="go2" transform="translate(' + g[0] + " " + g[1] + ") scale(" + g[2] + ')"><rect class="sel" x="-70" y="-70" width="142" height="84" rx="10"/><g id="go2anim">' + go2Svg() + "</g>" + tag(0, 16, "Go2") + "</g>";
    s += '<g id="persoon" display="none" transform="translate(' + L.persoonVan + " " + L.persoon[1] + ") scale(" + L.persoon[2] + ')">' + mens("p") + "</g>";
    s += '<g class="obj" data-obj="helper" id="helper" display="none" transform="translate(' + L.helper[0] + " " + L.helper[1] + ") scale(" + L.helper[2] + ')">' +
      '<rect class="sel" x="-20" y="-104" width="44" height="110" rx="8"/>' + mens("h") +
      '<g id="helperbubbel" transform="translate(' + (H.layout === "smal" ? "86 58" : "34 6") + ')">' + (H.layout === "smal" ? '<path d="M-56 -118 l-9 4 l9 3z" fill="#fff" stroke="#36404D" stroke-width=".8"/>' : '<path d="M-22 -104 l2 7 l6 -7z" fill="#fff" stroke="#36404D" stroke-width=".8"/>') + '<rect x="-56" y="-124" width="112" height="20" rx="10" fill="#fff" stroke="#36404D" stroke-width=".8"/>' +
      '<text x="0" y="-110" text-anchor="middle" class="bubbeltekst">Zal ik hem optillen?</text></g>' + tag(H.layout === "smal" ? 22 : 12, H.layout === "smal" ? 14 : 2, "Medestudent") + "</g>";
    var bg = L.beg;
    s += '<g class="obj" data-obj="begeleider" id="beg" transform="translate(' + bg[0] + " " + bg[1] + ") scale(" + bg[2] + ')"><rect class="sel" x="-33" y="-104" width="50" height="112" rx="8"/>' + mens("b") +
      tag(H.layout === "smal" ? -10 : 0, H.layout === "smal" ? 14 : 2, "Begeleider") + "</g>";
    s += '<g id="bubbel" opacity="0" transform="translate(' + bg[0] + " " + (bg[1] - 112 * bg[2]) + ')"><rect id="bubbelvorm" x="-40" y="-22" width="80" height="22" rx="11" fill="#fff" stroke="#36404D" stroke-width="1.2"/>' +
      '<path d="M6 -0.6 l4 7 l5 -7z" fill="#fff" stroke="#36404D" stroke-width="1.2"/><rect x="5" y="-2" width="11" height="3" fill="#fff"/>' +
      '<text id="bubbeltekst" x="0" y="-7" text-anchor="middle" class="bubbeltekst"></text></g>';
    s += schemaSvg(L);
    s += "</svg>";
    container.innerHTML = s;
    H.svg = container.querySelector("svg");
    H.pose = null; H.anim = null;
    toon(H.huidig ? { p: H.huidig.p, s: H.huidig.s } : POSES.plat);
  }

  /* ---------- Go2-houdingen (overvloeien tussen renders) ----------
     Ladder 0..8 = liggen, t12, t25, t37, opstaan, t62, t75, t87, staan. «h» blijft de logische heuphoogte (13 = ligt, 44 = staat)
     zodat game.js en de tests niets hoeven te weten van de beelden. */
  var LADDER = ["liggen", "t12", "t25", "t37", "opstaan", "t62", "t75", "t87", "staan"];
  var POSES = {
    plat: { p: 0, s: 0 }, staat: { p: 8, s: 0 }, loopt: { p: 8, s: 0 },
    scheef: { p: 0, s: 1 }, gedempt: { p: 0, s: 0 } // gedempt = motormodus; beeld = liggen
  };
  function hVan(st) { return st.s >= 0.5 ? 18 : 13 + (44 - 13) * st.p / 8; }
  function lerp2(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function toon(st) {
    // st.p (0..8) op de ladder, st.s (0..1) mengt naar «scheef».
    if (!H.svg) return;
    var i = Math.floor(Math.min(7.999, st.p)), k = st.p - i, op = {};
    var kz = Math.max(0, Math.min(1, (k - 0.2) / 0.6)); kz = kz * kz * (3 - 2 * kz); // korter overvloeien = minder dubbelbeeld
    FRAMES.forEach(function (f) { op[f] = 0; });
    var onder = LADDER[i], boven = LADDER[i + 1], hoofd;
    if (k < 0.001) { op[onder] = 1; hoofd = onder; }
    else if (k > 0.999) { op[boven] = 1; hoofd = boven; }
    else { op[onder] = kz > 0.999 ? 0 : 1; op[boven] = kz; hoofd = k < 0.5 ? onder : boven; }
    var led = lerp2(ANKER[onder].led, ANKER[boven].led, k), base = lerp2(ANKER[onder].base, ANKER[boven].base, k), slot = lerp2(ANKER[onder].slot, ANKER[boven].slot, k);
    if (st.s > 0) {
      if (st.s > 0.999) { FRAMES.forEach(function (f) { op[f] = 0; }); op.scheef = 1; }
      else op.scheef = st.s;
      led = lerp2(led, ANKER.scheef.led, st.s); base = lerp2(base, ANKER.scheef.base, st.s); slot = lerp2(slot, ANKER.scheef.slot, st.s);
    }
    FRAMES.forEach(function (f) { var n = document.getElementById("go2f-" + f); if (n) n.setAttribute("opacity", op[f].toFixed(3)); });
    var lg = document.getElementById("ledgroep");
    if (lg) lg.setAttribute("transform", "translate(" + led[0].toFixed(1) + " " + led[1].toFixed(1) + ")");
    var sl = document.getElementById("accuinslot");
    if (sl) sl.setAttribute("transform", "translate(" + slot[0].toFixed(1) + " " + slot[1].toFixed(1) + ")");
    var sch = document.getElementById("go2schaduw");
    if (sch) sch.setAttribute("transform", "scale(" + (1 - st.p * 0.015).toFixed(3) + " 1)");
    H.huidig = { h: hVan(st), p: st.p, s: st.s, base: base, slot: slot };
  }
  function lijfTransform(dx, dy, rot) {
    var l = document.getElementById("go2lijf"); if (!l) return;
    l.setAttribute("transform", dx || dy || rot ? "translate(" + dx.toFixed(2) + " " + dy.toFixed(2) + ") rotate(" + (rot || 0).toFixed(2) + " 0 0)" : "");
  }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  var lopen = null;
  function stopLopen() { if (lopen) { cancelAnimationFrame(lopen); lopen = null; lijfTransform(0, 0, 0); } }
  function startLopen() {
    stopLopen();
    toon(POSES.staat);
    if (reduced || H.snel) return;
    // lopen: rustig deinen (de render zelf beweegt de poten niet)
    var t0 = performance.now();
    var f = function (t) { var a = (t - t0) / 260; lijfTransform(Math.sin(a / 2) * 1.2, -Math.abs(Math.sin(a)) * 1.4, Math.sin(a) * 0.6); lopen = requestAnimationFrame(f); };
    lopen = requestAnimationFrame(f);
  }
  function naarPose(naam, ms) {
    stopLopen();
    if (H.anim) cancelAnimationFrame(H.anim);
    H.anim = null;
    lijfTransform(0, 0, 0);
    var doel = POSES[naam], cur = H.huidig || { p: 0, s: 0 }, van = { p: cur.p || 0, s: cur.s || 0 }, d = dur(ms || 0);
    H.poseNaam = naam;
    if (!d) { toon(doel); if (naam === "loopt") startLopen(); return; }
    var t0 = performance.now();
    var f = function (t) {
      var k = Math.min(1, (t - t0) / d), e = ease(k);
      var st = { p: van.p + (doel.p - van.p) * e, s: van.s + (doel.s - van.s) * e };
      // van/naar «scheef»: eerst mengen, de ladder pas daarna
      if (van.s !== doel.s && van.p !== doel.p) st.p = doel.s > van.s ? van.p + (doel.p - van.p) * Math.min(1, e * 2) : van.p + (doel.p - van.p) * Math.max(0, e * 2 - 1);
      toon(st);
      if (k < 1) H.anim = requestAnimationFrame(f); else { H.anim = null; toon(doel); if (naam === "loopt") startLopen(); }
    };
    H.anim = requestAnimationFrame(f);
  }
  function wiebel() {
    if (dur(900) === 0) return;
    if (H.anim) return;
    var t0 = performance.now(), loopt = !!lopen;
    stopLopen();
    var f = function (t) {
      var k = Math.min(1, (t - t0) / 900), a = Math.sin(k * Math.PI * 5) * (1 - k);
      lijfTransform(a * 1.5, 0, a * 3);
      if (k < 1) H.anim = requestAnimationFrame(f); else { H.anim = null; lijfTransform(0, 0, 0); if (loopt) startLopen(); }
    };
    H.anim = requestAnimationFrame(f);
  }

  /* ---------- tweens voor objecten ---------- */
  function tween(ms, fn, klaar) {
    var d = dur(ms);
    if (!d) { fn(1); if (klaar) klaar(); return; }
    var t0 = performance.now();
    var f = function (t) { var k = Math.min(1, (t - t0) / d); fn(ease(k)); if (k < 1) requestAnimationFrame(f); else if (klaar) klaar(); };
    requestAnimationFrame(f);
  }
  function zet(id, x, y, s) { var n = document.getElementById(id); if (n) n.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + s + ")"); }

  // v0.7: gebaren = wisselen tussen 3D-renders (oude hoeken blijven als namen voor de gebaren)
  var GEBAAR = { "0": "rust", "-165": "op", "-120": "duim", "-140": "zwaai1", "-110": "zwaai2", "-100": "zwaai1" };
  function arm(wie, kant, hoek) { mensFrame(wie, GEBAAR[String(hoek)] || "rust"); }
  function stappen(wie, ms) {
    // loopanimatie: stap1/stap2 wisselen, daarna rust
    if (dur(ms) === 0) { mensFrame(wie, "rust"); return; }
    var n = Math.max(2, Math.round(ms / 220));
    for (var i = 0; i < n; i++) (function (i) { later(function () { mensFrame(wie, i % 2 ? "stap2" : "stap1"); }, i * 220); })(i);
    later(function () { mensFrame(wie, "rust"); }, ms);
  }
  var timers = [];
  function later(fn, ms) { var t = setTimeout(fn, H.snel ? 0 : ms); timers.push(t); }

  var API = {
    LAYOUTS: LAYOUTS,
    bouw: bouw,
    set snel(b) { H.snel = !!b; },
    get snel() { return H.snel; },
    kiesLayout: function () { return window.innerWidth < 600 ? "smal" : "breed"; },
    pose: function (naam, animeer) {
      if (naam === "loopt" && !animeer) { H.poseNaam = "loopt"; startLopen(); return; }
      naarPose(naam, animeer ? (naam === "staat" ? 1500 : 1100) : 0);
    },
    wiebel: wiebel,
    led: function (kleur) {
      var l = document.getElementById("led"), g = document.getElementById("ledglow");
      if (!l) return;
      l.setAttribute("class", kleur);
      g.setAttribute("class", "glow " + kleur);
      g.setAttribute("opacity", kleur === "uit" ? "0" : ".45");
    },
    accu: function (w, animeer) {
      var L = H.L, a = L.accu, g = L.go2;
      API.accuBalk(w);
      if (H.accuBezig) return;
      var slot = document.getElementById("accuinslot");
      var bp = (H.huidig && H.huidig.slot) || ANKER.liggen.slot, doelX = g[0] + bp[0] * g[2], doelY = g[1] + bp[1] * g[2];
      var n2 = document.getElementById("obj-accu-svg");
      if (!n2) return;
      if (w.accuIn) {
        if (animeer && !H.snel && !reduced) {
          H.accuBezig = true;
          tween(800, function (k) {
            var x = a[0] + (doelX - a[0]) * k, y = a[1] + (doelY - a[1]) * k - Math.sin(Math.PI * k) * 30 * g[2];
            n2.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + (a[2] + (g[2] * 0.9 - a[2]) * k).toFixed(2) + ")");
          }, function () { H.accuBezig = false; slot.setAttribute("opacity", "1"); API.klik(); API.accuLabel(true); });
          API.schema(true);
        } else { slot.setAttribute("opacity", "1"); API.accuLabel(true); }
      } else { n2.setAttribute("transform", "translate(" + a[0] + " " + a[1] + ") scale(" + a[2] + ")"); if (slot) slot.setAttribute("opacity", "0"); API.accuLabel(false); }
    },
    accuBalk: function (w) {
      var balk = document.getElementById("accubalk");
      if (balk) {
        var segs = "", n = w.accuGezien ? Math.max(1, Math.round(w.accuNiveau / 25)) : 0;
        for (var i = 0; i < 4; i++) { var q = PM.accu.pts["led" + i]; segs += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r=".75" fill="' + (i < n ? (w.accuNiveau < 20 ? "#E4002B" : "#1A9C3E") : "#2B3038") + '"/>'; }
        balk.innerHTML = segs;
      }
      var gt = document.getElementById("accugetal"), tt = document.getElementById("accutekst");
      if (tt) tt.textContent = w.accuNiveau + " %";
      if (gt) gt.setAttribute("opacity", w.accuGezien && !w.accuIn ? "1" : "0");
    },
    accuLabel: function (inGo2) {
      // Accu in de Go2: de accu blijft aanklikbaar via een klein label naast de Go2.
      var n = document.getElementById("obj-accu-svg");
      if (!n) return;
      if (inGo2) {
        var L = H.L, g = L.go2;
        var sl = (H.huidig && H.huidig.slot) || ANKER.liggen.slot;
        n.setAttribute("transform", "translate(" + (g[0] + 70 * g[2]).toFixed(1) + " " + (g[1] + 2 * g[2]).toFixed(1) + ") scale(" + L.accu[2] + ")");
        n.classList.add("ingezet");
      } else n.classList.remove("ingezet");
    },
    schema: function (aan) {
      // inzoom-schema: accu schuift van onder (de flank) in de linkerschacht, knop boven, klik, gesp dicht
      var g = document.getElementById("accuschema"); if (!g) return;
      var acc = document.getElementById("schemaaccu"), gesp = document.getElementById("gespbalk"), tx = document.getElementById("schematekst");
      if (!aan) { g.setAttribute("opacity", "0"); H.schemaAan = false; return; }
      H.schemaAan = true;
      g.setAttribute("opacity", "1"); tx.textContent = "Links in de romp, knop boven";
      acc.setAttribute("opacity", "0"); gesp.setAttribute("transform", "rotate(-28 -8 0)");
      tween(700, function (k) { acc.setAttribute("opacity", k.toFixed(2)); acc.setAttribute("transform", "translate(0 " + ((1 - k) * 14).toFixed(1) + ")"); }, function () {
        tx.textContent = "Klik!";
        later(function () { gesp.setAttribute("transform", ""); tx.textContent = "Klik! Gesp dicht."; }, 500);
        later(function () { API.schema(false); }, 4200);
      });
    },
    schemaAan: function () { return !!H.schemaAan; },
    klik: function () {
      var k = document.getElementById("klik"); if (!k) return;
      var kb = (H.huidig && H.huidig.slot) || ANKER.liggen.slot; k.setAttribute("transform", "translate(" + kb[0].toFixed(1) + " " + (kb[1] - 16).toFixed(1) + ")");
      k.setAttribute("opacity", "1"); k.classList.remove("pop"); void k.getBoundingClientRect(); k.classList.add("pop");
      later(function () { k.setAttribute("opacity", "0"); }, 1100);
    },
    bubbel: function (tekst, ms) {
      var b = document.getElementById("bubbel"), t = document.getElementById("bubbeltekst"), r = document.getElementById("bubbelvorm");
      if (!b) return;
      if (!tekst) { b.setAttribute("opacity", "0"); return; }
      t.textContent = tekst;
      var w = Math.round(tekst.length * 6.4 + 20);
      r.setAttribute("x", String(-w / 2)); r.setAttribute("width", String(w));
      b.setAttribute("opacity", "1"); b.classList.remove("pop"); void b.getBoundingClientRect(); b.classList.add("pop");
      if (ms) later(function () { b.setAttribute("opacity", "0"); }, ms);
    },
    handOp: function () { arm("b", "R", -165, 250); later(function () { arm("b", "R", 0, 350); }, 1700); },
    duim: function () { arm("b", "R", -120, 300); later(function () { arm("b", "R", 0, 350); }, 1800); },
    zwaai: function () { arm("b", "R", -140, 250); later(function () { arm("b", "R", -110, 200); }, 300); later(function () { arm("b", "R", -140, 200); }, 550); later(function () { arm("b", "R", 0, 300); }, 900); },
    piep: function () {
      var p = document.getElementById("piep"); if (!p) return;
      p.setAttribute("opacity", "1"); later(function () { p.setAttribute("opacity", "0"); }, 1800);
    },
    puls: function () { var z = document.getElementById("zonevlak"); if (!z) return; z.classList.remove("puls"); void z.getBoundingClientRect(); z.classList.add("puls"); },
    remote: function (aan) {
      ["rled", "rled2"].forEach(function (id) { var r = document.getElementById(id); if (r) r.setAttribute("fill", aan ? "#1A9C3E" : "#8A96A3"); });
    },
    tas: function (zicht, opgemerkt) {
      var t = document.getElementById("tas"); if (!t) return;
      t.setAttribute("display", zicht ? "inline" : "none");
      var r = document.getElementById("tasring"); if (r) r.setAttribute("class", opgemerkt ? "opgemerkt" : "");
    },
    persoon: function (zicht, animeer) {
      var L = H.L, p = document.getElementById("persoon"); if (!p) return;
      p.setAttribute("display", zicht ? "inline" : "none");
      if (!zicht) return;
      if (animeer) { stappen("p", 1300); } else mensFrame("p", "rust");
      if (animeer) tween(1300, function (k) { zet("persoon", L.persoonVan + (L.persoon[0] - L.persoonVan) * k, L.persoon[1] - Math.abs(Math.sin(k * Math.PI * 4)) * 2, L.persoon[2]); });
      else zet("persoon", L.persoon[0], L.persoon[1], L.persoon[2]);
    },
    helper: function (zicht, animeer) {
      var L = H.L, p = document.getElementById("helper"); if (!p) return;
      p.setAttribute("display", zicht ? "inline" : "none");
      if (!zicht) return;
      var van = L.helper[0] - 70;
      if (animeer) stappen("h", 1000); else mensFrame("h", "rust");
      if (animeer) tween(1000, function (k) { zet("helper", van + (L.helper[0] - van) * k, L.helper[1] - Math.abs(Math.sin(k * Math.PI * 3)) * 2, L.helper[2]); });
      else zet("helper", L.helper[0], L.helper[1], L.helper[2]);
      if (animeer) { later(function () { arm("h", "R", -100); }, 1050); later(function () { arm("h", "R", 0); }, 1900); }
    },
    gekozen: function (id) {
      var objs = H.svg ? H.svg.querySelectorAll(".obj") : [];
      for (var i = 0; i < objs.length; i++) objs[i].classList.toggle("gekozen", objs[i].getAttribute("data-obj") === id);
    },
    stopAlles: function () { H.accuBezig = false; H.schemaAan = false; var sg = document.getElementById("accuschema"); if (sg) sg.setAttribute("opacity", "0"); timers.forEach(clearTimeout); timers = []; stopLopen(); if (H.anim) cancelAnimationFrame(H.anim); H.anim = null; },
    poseNaam: function () { return H.poseNaam; },
    huidig: function () { return H.huidig; }
  };
  window.HAL = API;
})();
