/* OG-02 v0.8 · Gantry-illustratie: alle objecten als lokale 3D WebP-renders (geen WebGL in de browser, geen netwerk).
   Twee indelingen: «breed» (>= 600 px) en «smal» (telefoon, ingezoomd en hoger).
   G1: renders van het officiële G1-model (unitree_ros robots/g1_description, g1_29dof_rev_1_0, commit de7f712),
   BSD 3-Clause, Copyright (c) 2016-2022 HangZhou YuShu TECHNOLOGY CO.,LTD. ("Unitree Robotics").
   Gemaakt op de box met tools/g1_frames.py (houdingen) + tools/render-g1/ (three.js, alleen tijdens de build).
   Houdingen slap, klaar, tussenstanden en stappen zijn EIGEN didactische houdingen (geen Unitree-pose).
   Gantry, touw, haak, accu en afstandsbediening: eigen tekening, schematisch, niet op schaal.
   Personen (v0.5): eigen SVG in 3/4-aanzicht, werkkleding en veiligheidsschoenen; rol via label plus icoon, niet alleen kleur.
   Touw (v0.5): haak aan de twee schouderogen (G1-UM blz. 14), touw verticaal boven het hoofd langs, geen overlap met hoofd of romp.
   Frame (v0.5, Engineer 5-12): gele handlier met slinger (geen elektrische takel), rode haak met klep; de lier staat vast op de linkerstaander.
   Signalen alleen als tekst: de remote piept + DL-lampje rechts brandt, enkeltik. Geen ledkleuren van robot of remote als signaal; geen ventilator- of motorgeluid.
   Accu (Kennisbank 5-12 06:13, Erik 06:15/06:18): schacht in de ZIJKANT van de romp, linkerzijde van de robot (in beeld rechts als het gezicht naar ons wijst). Volgt uit de afbeeldingen en een schoolfoto, niet uit de tekst.
   Het pack schuift van opzij in. Buitenvlak: vier ledjes, klem boven en klem onder, aan/uit-knop aan de rand naar de rug. Eigen schema (#accuschema, 3/4-zijaanzicht) plus een overlay op de G1-render; geen auteursrechtelijk beschermde uitsneden in de build.
   Geen rood licht als «fout»-signaal. Geen knoppen in beeld.
*/
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var H = { snel: false };
  function dur(n) { return H.snel ? 0 : (reduced ? 0 : n); }
  var timers = [];
  function later(fn, n) { var t = setTimeout(fn, dur(n)); timers.push(t); }
  /* Toon-tijd (tekstballon, geluidstekst, gebaar): ook bij «minder beweging» lang genoeg zichtbaar. */
  function toonLater(fn, n) { var t = setTimeout(fn, H.snel ? 0 : n); timers.push(t); }

  /* Render-ankers (beeldpixels in img/g1_*.webp, 269 x 596).
     voet/kop: tools/render-g1/meta-v0.1.json. BEELD.oogY blijft het vaste hang-anker (bovenlijf), niet het ophangoog.
     OOG = speciale ophangogen op de schouders (G1-UM blz. 14, «suspension buckles on both shoulders»),
     gemeten op dezelfde renders: bovenop de witte schouderkappen, naast de hals — niet op het hoofd.
     In v0.1/v0.2 stonden deze punten per abuis op de zijkant van het hoofd (daardoor zat de haak in het hoofd).
     In de URDF g1_29dof_rev_1_0 (en de meshes) staat geen apart ophangoog of tilpunt; g1_pl.urdf heeft wel
     een handle_link midden op de rug, dat is een draagbeugel, niet het officiële hangpunt.
     HOOFD = kader om de kopsilhouet, voor de overlap-check (zonder de schouders). */
  var BEELD = { w: 269, h: 596, cx: 134.4, oogY: 73.5, kopY: 13.9 };
  var VOET = { slap: 582.8, t33: 575.9, t66: 566.1, klaar: 553.7, stapL: 553.7, stapR: 553.7 };
  var OOG = { L: [166, 94], R: [98, 98] };
  var HOOFD = { x: 101, y: 8, w: 60, h: 82 };
  var ENKEL = { L: [170, 540], R: [88, 547] };
  var FRAMES = ["slap", "t33", "t66", "klaar", "stapL", "stapR"];

  var LAYOUTS = {
    breed: { vb: [0, 0, 400, 220], vloer: 118, cx: 200, beam: 20, postL: 146, postR: 254, basis: 206, k: 0.2, voetVloer: 204, voetHang: 190, touwLen: 22,
      zone: [94, 176, 214, 38], touwIn: [126, 212, 1.25], touwUit: [298, 214, 1.25], beg: [70, 216, 1.25], kar: [376, 178, 1], helper: [26, 218, 1.18],
      ramen: [[214, 26, 0, 0]], bord: [16, 20],
      schema: [310, 4], tags: { gantry: [254, 12], accu: [372, 102], remote: [388, 118], beg: [70, -20], helper: [26, 8] } },
    smal: { vb: [0, 0, 350, 300], vloer: 128, cx: 150, beam: 22, postL: 88, postR: 212, basis: 288, k: 0.3, voetVloer: 282, voetHang: 268, touwLen: 30,
      zone: [52, 250, 196, 46], touwIn: [66, 298, 1.35], touwUit: [18, 298, 1.35], beg: [270, 299, 1.35], kar: [262, 152, 0.85], helper: [232, 300, 1.35],
      bord: [-200, 0], schema: [6, 54],
      tags: { gantry: [240, 40], accu: [244, 92], remote: [258, 74], beg: [278, -12], helper: [214, 10] } }
  };


  function tint(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function c(v) { v = Math.max(0, Math.min(255, Math.round(v * f))); return (v < 16 ? "0" : "") + v.toString(16); }
    return "#" + c(r) + c(g) + c(b);
  }

  function rolIcoon(naam, x, y, smal) {
    var s = smal ? 1.15 : 1, g = '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" fill="none" stroke="#1F2A3A" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round">';
    if (naam === "clip") g += '<rect x="-2.6" y="-2.1" width="5.2" height="6.4" rx=".6" fill="#F7F4EA"/><rect x="-1.5" y="-3.1" width="3" height="1.7" rx=".35" fill="#F7F4EA"/><path d="M-1.4 0.2h2.8M-1.4 1.8h2.8M-1.4 3.4h1.8"/>';
    else if (naam === "haak") g += '<path d="M-0.7 -2.6V0.4Q-0.7 2.6 1.6 2.6Q3.3 2.6 3.3 1.1" fill="none"/><circle cx="-0.7" cy="-2.8" r="1.15" fill="#F7F4EA"/><path d="M-2.6 3.4c1.2-1.6 3.8-1.6 5.2 0" />';
    else if (naam === "student") g += '<circle cx="0" cy="-1.6" r="1.7" fill="#F7F4EA"/><path d="M-2.6 3.3Q0 1.2 2.6 3.3" fill="#F7F4EA"/><rect x="-2.5" y="1.6" width="5" height="2.6" rx=".35" fill="#F7F4EA"/>';
    return g + "</g>";
  }

  /* 3D-render-metadata (gegenereerd met tools/render-g1-props/, drie.js alleen tijdens build).
     Alle objecten in de hal zijn 3D WebP-renders; geen WebGL in de browser. */
  var PM = {
    gantry_breed: { x: -68.6, y: -193.78, w: 137.2, h: 197.6, pts: { katrol: [0, -177.17], lierTop: [-51.59, -75.92], postLTop: [-50.08, -187.43] } },
    gantry_smal:  { x: -76.75, y: -273.78, w: 153.5, h: 278.0, pts: { katrol: [0, -256.57], lierTop: [-59.46, -76.09], postLTop: [-57.96, -267.0] } },
    haak:         { x: -8.14, y: -1.72, w: 15.64, h: 20.93, pts: { oog: [0, 16.04] }, frames: ["haak_vast", "haak_los"] },
    kar:          { x: -35.0, y: -48.82, w: 70.0, h: 53.75, pts: { blad: [0, -43.23] } },
    accu:         { x: -11.7, y: -28.63, w: 23.4, h: 30.6, pts: { led0: [-7.13, -12.43], led1: [-4.97, -12.27], led2: [-2.82, -12.1], led3: [-0.66, -11.94], knop: [3.91, -11.59], top: [0, -27.07] } },
    remote:       { x: -15.1, y: -14.51, w: 30.9, h: 18.4, pts: { rdl: [6.78, -10.17] } },
    beg:          { x: -14.75, y: -101.72, w: 41.88, h: 114.25, frames: ["beg_rust", "beg_op", "beg_duim"] },
    touw:         { x: -16.75, y: -93.35, w: 37.5, h: 96.75, frames: ["touw_rust", "touw_stap1", "touw_stap2"] },
    help:         { x: -14.88, y: -92.97, w: 33.5, h: 96.5, frames: ["help_rust"] },
    hal_breed:    { x: -180, y: -90, w: 760, h: 400 },
    hal_smal:     { x: -140, y: -110, w: 630, h: 520 }
  };

  function plaatje(naam, id, extra) {
    var m = PM[naam];
    return '<image' + (id ? ' id="' + id + '"' : "") + ' class="prop3d" href="img/' + naam + '.webp" x="' + m.x + '" y="' + m.y + '" width="' + m.w + '" height="' + m.h + '" preserveAspectRatio="none"' + (extra || "") + "/>";
  }
  function figuur3d(groep, prefix) {
    var m = PM[groep], s = schaduw(15, 3.2);
    m.frames.forEach(function (f, i) {
      s += '<image id="' + prefix + "-" + f + '" class="prop3d" href="img/' + f + '.webp" x="' + m.x + '" y="' + m.y + '" width="' + m.w + '" height="' + m.h + '" preserveAspectRatio="none" opacity="' + (i === 0 ? "1" : "0") + '"/>';
    });
    return s;
  }
  function zetFiguur(groep, prefix, frame) {
    var m = PM[groep]; if (!m || !m.frames) return;
    m.frames.forEach(function (f) {
      var n = $(prefix + "-" + f);
      if (n) n.setAttribute("opacity", f === frame ? "1" : "0");
    });
  }

  function tag(x, y, tekst, obj, icoon) {
    var smal = H.layout === "smal", ico = icoon ? (smal ? 11 : 10) : 0;
    var regels = String(tekst).split("\n"), lang = 0, lh = smal ? 11.5 : 10;
    regels.forEach(function (r) { lang = Math.max(lang, r.length); });
    var w = Math.round(lang * (smal ? 6.3 : 5.3) + 12 + ico), hh = (smal ? 17 : 15) + (regels.length - 1) * lh;
    var tx = icoon ? ico * 0.28 : 0, top = -hh / 2 - 0.5, b1 = top + (smal ? 12.5 : 11);
    var tekstSvg = regels.map(function (r, i) { return '<tspan x="' + tx + '" y="' + (b1 + i * lh).toFixed(1) + '">' + r + "</tspan>"; }).join("");
    return '<g class="tag obj" data-obj="' + obj + '" data-tag="' + obj + '" transform="translate(' + x + " " + y + ')">' +
      '<rect x="' + (-w / 2) + '" y="' + top + '" width="' + w + '" height="' + hh + '" rx="' + (regels.length > 1 ? 9 : hh / 2) + '" fill="#fff" fill-opacity=".94" stroke="#36404D" stroke-width=".8"/>' +
      (icoon ? rolIcoon(icoon, -w / 2 + (smal ? 8 : 7), smal ? -0.4 : -0.2, smal) : "") +
      '<text x="' + tx + '" y="' + b1.toFixed(1) + '" text-anchor="middle" class="taglabel">' + tekstSvg + "</text></g>";
  }
  function schaduw(rx, ry) { return '<ellipse cx="0" cy="0" rx="' + rx + '" ry="' + ry + '" fill="url(#gSchaduw)"/>'; }

  function achtergrond(L) {
    var key = H.layout === "smal" ? "hal_smal" : "hal_breed";
    var m = PM[key];
    var s = '<image id="halbeeld" class="prop3d" href="img/' + key + '.webp" x="' + m.x + '" y="' + m.y + '" width="' + m.w + '" height="' + m.h + '" preserveAspectRatio="none"/>';
    // onzichtbaar obstakelkader op het 3D-wandbord zodat labels er niet overheen liggen
    if (H.layout !== "smal") s += '<rect id="gantrybord" x="290" y="80" width="60" height="22" fill="none" pointer-events="none"/>';
    return s;
  }

  function zoneSvg(L) {
    var z = L.zone;
    return '<g id="zone"><rect id="zonevlak" x="' + z[0] + '" y="' + z[1] + '" width="' + z[2] + '" height="' + z[3] + '" rx="10" fill="#E4002B" fill-opacity=".08" stroke="#E4002B" stroke-width="1.4" stroke-dasharray="6 4"/>' +
      '<text x="' + (z[0] + z[2] / 2 + 40) + '" y="' + (z[1] + z[3] - 5) + '" text-anchor="start" class="vloertekst">ZONE</text></g>';
  }

  function gantrySvg(L) {
    var key = H.layout === "smal" ? "gantry_smal" : "gantry_breed";
    var y0 = L.beam, yb = L.basis, a = L.postL, b = L.postR;
    var s = '<g id="gantry" class="obj" data-obj="gantry" tabindex="-1">';
    s += '<rect class="sel" x="' + (a - 12) + '" y="' + (y0 - 10) + '" width="' + (b - a + 24) + '" height="' + (yb - y0 + 20) + '" rx="8"/>';
    s += '<g transform="translate(' + L.cx + " " + yb + ')">' + plaatje(key, "gantry3d") + "</g>";
    s += "</g>";
    return s;
  }

  function g1Svg() {
    var s = '<g id="g1" class="obj" data-obj="g1" tabindex="-1">';
    s += '<rect class="sel" id="g1sel" x="0" y="0" width="10" height="10" rx="8"/>';
    s += '<ellipse id="g1schaduw" cx="0" cy="0" rx="22" ry="4" fill="url(#gSchaduw)"/>';
    s += '<g id="g1lijf"><rect id="g1hit" x="0" y="0" width="10" height="10" fill="#fff" fill-opacity="0"/>';
    FRAMES.forEach(function (f) { s += '<image id="g1f-' + f + '" class="g1frame" href="img/g1_' + f + '.webp" x="0" y="0" width="10" height="10" preserveAspectRatio="none" opacity="0"/>'; });
    s += '<rect id="g1hoofd" x="0" y="0" width="10" height="10" fill="none" pointer-events="none"/>';
    s += g1AccuSvg();
    s += "</g></g>";
    return s;
  }

  function touwSvg() {
    var hm = PM.haak;
    return '<g id="touwgroep" class="obj" data-obj="touw" tabindex="-1"><rect class="sel" id="touwsel" x="0" y="0" width="10" height="10" rx="6"/>' +
      '<path id="touwlijn-sh" d="" stroke="#6E4A14" stroke-width="2.8" stroke-opacity=".55" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path id="touwlijn" d="" stroke="#C98A2B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path id="touwVerticaal-sh" d="" stroke="#6E4A14" stroke-width="2.8" stroke-opacity=".55" fill="none" stroke-linecap="round"/>' +
      '<path id="touwVerticaal" d="" stroke="#C98A2B" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path id="touwogen-sh" d="" stroke="#6E4A14" stroke-width="2.6" stroke-opacity=".5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path id="touwogen" d="" stroke="#C98A2B" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g id="schouderogen"></g>' +
      '<g id="haak">' +
        '<image id="haak-vast" class="prop3d" href="img/haak_vast.webp" x="' + hm.x + '" y="' + hm.y + '" width="' + hm.w + '" height="' + hm.h + '" preserveAspectRatio="none" opacity="0"/>' +
        '<image id="haak-los" class="prop3d" href="img/haak_los.webp" x="' + hm.x + '" y="' + hm.y + '" width="' + hm.w + '" height="' + hm.h + '" preserveAspectRatio="none" opacity="1"/>' +
      '</g>' +
      '<rect id="touwhit" x="0" y="0" width="10" height="10" fill="#fff" fill-opacity="0"/></g>';
  }

  function karSvg() {
    return schaduw(32, 4.5) + plaatje("kar", "kar3d");
  }

  /* Eigen tekening van het packvlak (voor het didactische zijkant-schema en het zijvak op de G1-render). */
  function packVlak(id, x, y, w, h) {
    var rgt = x + w - 2.2, mid = x + w / 2, top = y + 2.2, bot = y + h - 2.2, cy = y + h * 0.52;
    var ledW = Math.max(1.2, (w - 8) / 4 - 0.4), ledH = Math.max(1.6, h * 0.14), ledY = cy - ledH - 1.2, gap = ledW + 0.55;
    var led0 = mid - 2 * gap + gap / 2;
    var s = '<g id="' + id + '">';
    s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.6" fill="#D6DBE0" stroke="#36404D" stroke-width=".8"/>';
    s += '<rect class="klem" x="' + (mid - w * 0.22) + '" y="' + (top - 0.4) + '" width="' + (w * 0.44) + '" height="' + Math.max(2, h * 0.12) + '" rx=".6" fill="#36404D"/>';
    s += '<rect class="klem" x="' + (mid - w * 0.22) + '" y="' + (bot - Math.max(2, h * 0.12) + 0.4) + '" width="' + (w * 0.44) + '" height="' + Math.max(2, h * 0.12) + '" rx=".6" fill="#36404D"/>';
    for (var i = 0; i < 4; i++) s += '<rect id="' + id + '-led' + (i + 1) + '" x="' + (led0 + i * gap - ledW / 2) + '" y="' + ledY + '" width="' + ledW + '" height="' + ledH + '" rx=".3" fill="#8A96A3"/>';
    s += '<circle id="' + id + '-knop" cx="' + rgt + '" cy="' + cy + '" r="' + Math.max(1.3, w * 0.12) + '" fill="#2B3038" stroke="#fff" stroke-width=".4"/>';
    s += '<circle cx="' + rgt + '" cy="' + cy + '" r="0.45" fill="#D6DBE0"/>';
    s += "</g>";
    return s;
  }
  function zetPackLeds(id, aan, leeg) {
    for (var i = 1; i <= 4; i++) {
      var n = $(id + "-led" + i); if (!n) continue;
      n.setAttribute("fill", !aan ? "#8A96A3" : (leeg ? (i === 1 ? "#F2B705" : "#8A96A3") : "#1A9C3E"));
    }
  }
  function accuSchemaSvg() {
    /* 3/4-vooraanzicht van de romp; schacht in de linkerzijde van de robot (= rechts in beeld). Schuifpijl van opzij. */
    return '<g id="accuschema" aria-hidden="true" pointer-events="none"><rect x="0" y="0" width="86" height="78" rx="5" fill="#fff" fill-opacity=".94" stroke="#C5CDD6"/>' +
      '<text x="43" y="9" font-size="7" text-anchor="middle" fill="#36404D" font-weight="700">Zijkant (schema)</text>' +
      '<ellipse cx="30" cy="19" rx="7.2" ry="6.2" fill="#EAEDF1" stroke="#36404D" stroke-width=".8"/>' +
      '<rect x="24.5" y="17.2" width="11" height="4.2" rx="1.1" fill="#2B3038"/>' +
      '<rect x="26.5" y="24.2" width="7" height="3.4" fill="#EAEDF1" stroke="#36404D" stroke-width=".7"/>' +
      '<path d="M20 28 Q18 29 18.5 36 L21 62 Q31 66 42 62 L49.5 36 Q50 29 46 28 Z" fill="#EAEDF1" stroke="#36404D" stroke-width=".9"/>' +
      '<rect id="zijvak" x="44" y="33" width="15" height="23" rx="1.6" fill="#F5F7FA" stroke="#36404D" stroke-width=".9" stroke-dasharray="2 1.4"/>' +
      '<g id="zijaccu" display="none">' + packVlak("zijpack", 44, 33, 15, 23) + "</g>" +
      '<g id="zijpijl" stroke="#36404D" stroke-width="1.35" fill="none" stroke-linecap="round"><path d="M82 44.5 H63 M67 41.2 L63 44.5 L67 47.8"/></g></g>';
  }
  function g1AccuSvg() {
    return '<g id="g1accu" pointer-events="none" display="none">' +
      '<rect id="g1zijvak" x="0" y="0" width="16" height="26" rx="1.8" fill="#F5F7FA" fill-opacity=".55" stroke="#36404D" stroke-width=".9" stroke-dasharray="2 1.4"/>' +
      '<g id="g1zijaccu" display="none">' + packVlak("g1pack", 0, 0, 16, 26) + "</g></g>";
  }
  function accuSvg() {
    var p = PM.accu.pts;
    var s = '<g id="accu" class="obj" data-obj="accu" tabindex="-1"><rect class="sel" x="-16" y="-31" width="32" height="35" rx="5"/>' +
      plaatje("accu", "accu3d");
    for (var i = 0; i < 4; i++) {
      var pt = p["led" + i];
      s += '<rect id="karpack-led' + (i + 1) + '" x="' + (pt[0] - 0.85).toFixed(2) + '" y="' + (pt[1] - 1.0).toFixed(2) + '" width="1.7" height="2.0" rx=".35" fill="#8A96A3"/>';
    }
    s += "</g>";
    return s;
  }
  function remoteSvg() {
    var p = PM.remote.pts;
    return '<g id="remote" class="obj" data-obj="remote" tabindex="-1"><rect class="sel" x="-18" y="-17" width="36" height="22" rx="5"/>' +
      plaatje("remote", "remote3d") +
      '<circle id="rled" cx="' + p.rdl[0].toFixed(2) + '" cy="' + p.rdl[1].toFixed(2) + '" r="1.2" fill="#8A96A3" stroke="#1C2026" stroke-width=".25"/></g>';
  }

  function bouwSvg(L) {
    var s = '<svg xmlns="' + NS + '" viewBox="' + L.vb.join(" ") + '" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="scenetitel">';
    s += '<title id="scenetitel">De G1 in de gantry, met een gele handlier met slinger, touw en rode haak met klep, de touwbediener (tweede medewerker), de begeleider en een kar met accu en afstandsbediening</title>';
    s += "<defs>" +
      '<radialGradient id="gSchaduw"><stop offset="0" stop-color="#1B2230" stop-opacity=".38"/><stop offset="1" stop-color="#1B2230" stop-opacity="0"/></radialGradient>' +
      "</defs>";
    s += achtergrond(L) + zoneSvg(L);
    s += '<g id="kar" class="obj" data-obj="accu" transform="translate(' + L.kar[0] + " " + L.kar[1] + ") scale(" + L.kar[2] + ')">' + karSvg() + "</g>";
    s += '<g id="schemapos" transform="translate(' + L.schema[0] + " " + L.schema[1] + ')">' + accuSchemaSvg() + "</g>";
    var bladY = L.kar[1] + PM.kar.pts.blad[1] * L.kar[2];
    s += '<g id="accupos" transform="translate(' + (L.kar[0] - 13 * L.kar[2]).toFixed(1) + " " + bladY.toFixed(1) + ") scale(" + (L.kar[2] * 0.92).toFixed(3) + ')">' + accuSvg() + "</g>";
    s += '<g id="remotepos" transform="translate(' + (L.kar[0] + 15 * L.kar[2]).toFixed(1) + " " + bladY.toFixed(1) + ") scale(" + (L.kar[2] * 0.95).toFixed(3) + ')">' + remoteSvg() + "</g>";
    s += gantrySvg(L) + g1Svg() + touwSvg();
    s += '<g id="touwbed" class="obj" data-obj="touw" tabindex="-1"><rect class="sel" x="-22" y="-102" width="44" height="106" rx="8"/>' + figuur3d("touw", "t") + "</g>";
    s += '<g id="begeleider" class="obj" data-obj="begeleider" tabindex="-1"><rect class="sel" x="-22" y="-104" width="46" height="108" rx="8"/>' + figuur3d("beg", "b") + "</g>";
    s += '<g id="helper" class="obj" data-obj="helper" tabindex="-1" display="none"><rect class="sel" x="-20" y="-100" width="42" height="104" rx="8"/>' + figuur3d("help", "h") + "</g>";
    s += '<g id="tags">' + tag(L.tags.gantry[0], L.tags.gantry[1], "Gantry", "gantry") + tag(0, 0, "Touwbediener\n(tweede medewerker)", "touw", "haak") +
      '<g id="g1tag">' + tag(0, 0, "G1", "g1") + "</g>" + tag(L.tags.accu[0], L.tags.accu[1], "Accu", "accu") + tag(L.tags.remote[0], L.tags.remote[1], "Afstandsbediening", "remote") +
      tag(L.tags.beg[0], L.beg[1] - 99 * L.beg[2] - 10 + L.tags.beg[1], "Begeleider", "begeleider", "clip") + '<g id="helpertag" display="none">' + tag(L.tags.helper[0], L.helper[1] - 99 * L.helper[2] - 10 + L.tags.helper[1], "Medestudent", "helper", "student") + "</g></g>";
    s += '<g id="geluid" opacity="0"><rect x="-26" y="-9" width="52" height="15" rx="7.5" fill="#fff" stroke="#36404D" stroke-width=".8"/><text id="geluidtekst" x="0" y="2" text-anchor="middle" class="bubbeltekst">tik</text></g>';
    s += '<g id="bubbel" opacity="0"><path id="bubbelvorm" d="" fill="#fff" stroke="#36404D" stroke-width=".9"/><text id="bubbeltekst" x="0" y="0" text-anchor="middle" class="bubbeltekst"></text></g>';
    s += "</svg>";
    return s;
  }

  /* ---------- toestand en tekenen ---------- */
  function $(id) { return document.getElementById(id); }
  function zet(id, x, y, s) { var n = $(id); if (n) n.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")" + (s != null ? " scale(" + s + ")" : "")); }
  function zetPersoon(id, x, y, s, flip) {
    var n = $(id); if (!n) return;
    n.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + (flip ? -s : s).toFixed(3) + " " + s.toFixed(3) + ")");
  }
  function tween(ms, fn, klaar) {
    var d = dur(ms);
    if (!d) { fn(1); if (klaar) klaar(); return; }
    var t0 = null;
    function stap(t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / d); fn(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k < 1) H.anim = requestAnimationFrame(stap); else { H.anim = null; if (klaar) klaar(); } }
    H.anim = requestAnimationFrame(stap);
  }

  /* Huidige geometrie van de G1: x-verschuiving, voet-y en of hij aan het touw hangt. */
  var G = { frame: "slap", dx: 0, voetY: 0, hangt: false, haak: "los", spanning: false, touwbed: "in", accu: "kar", accuAan: false, accuLeeg: false };
  function g1Geo() {
    var L = H.L, k = L.k, f = G.frame;
    var x = L.cx + G.dx - BEELD.cx * k, y = G.voetY - VOET[f] * k;
    return { x: x, y: y, w: BEELD.w * k, h: BEELD.h * k, oogL: [x + OOG.L[0] * k, y + OOG.L[1] * k], oogR: [x + OOG.R[0] * k, y + OOG.R[1] * k],
      enkel: [x + (ENKEL.L[0] + ENKEL.R[0]) / 2 * k, y + (ENKEL.L[1] + ENKEL.R[1]) / 2 * k],
      kop: [x + BEELD.cx * k, y + BEELD.kopY * k],
      hoofd: { x: x + HOOFD.x * k, y: y + HOOFD.y * k, w: HOOFD.w * k, h: HOOFD.h * k } };
  }
  function tekenG1() {
    var g = g1Geo(), L = H.L;
    FRAMES.forEach(function (f) {
      var n = $("g1f-" + f); if (!n) return;
      n.setAttribute("x", g.x.toFixed(1)); n.setAttribute("y", g.y.toFixed(1)); n.setAttribute("width", g.w.toFixed(1)); n.setAttribute("height", g.h.toFixed(1));
      n.setAttribute("opacity", f === G.frame ? "1" : "0");
    });
    ["g1hit", "g1sel"].forEach(function (id) { var n = $(id); if (!n) return; n.setAttribute("x", (g.x + g.w * 0.18).toFixed(1)); n.setAttribute("y", (g.y - 2).toFixed(1)); n.setAttribute("width", (g.w * 0.64).toFixed(1)); n.setAttribute("height", (g.h + 4).toFixed(1)); });
    var sch = $("g1schaduw");
    if (sch) { sch.setAttribute("cx", (L.cx + G.dx).toFixed(1)); sch.setAttribute("cy", (L.voetVloer + 1).toFixed(1)); sch.setAttribute("opacity", G.hangt ? ".45" : "1"); sch.setAttribute("rx", (22 * L.k / 0.2).toFixed(1)); }
    if (H.anker) { H.anker.g1 = [g.x + g.w * 0.82, g.y + g.h * 0.32]; legTags(); }
    var hk = $("g1hoofd");
    if (hk) { hk.setAttribute("x", g.hoofd.x.toFixed(1)); hk.setAttribute("y", g.hoofd.y.toFixed(1)); hk.setAttribute("width", g.hoofd.w.toFixed(1)); hk.setAttribute("height", g.hoofd.h.toFixed(1)); }
    var ga = $("g1accu");
    if (ga) {
      /* linkerzijde van de robot = rechts in het 3/4-beeld; coordinaten in het G1-beeld (269 x 596) */
      var s = L.k;
      ga.setAttribute("transform", "translate(" + (g.x + 176 * s).toFixed(1) + " " + (g.y + 150 * s).toFixed(1) + ") scale(" + (s).toFixed(3) + ")");
      ga.setAttribute("display", "inline");
      var inR = G.accu === "robot";
      var gv = $("g1zijvak"), gp = $("g1zijaccu");
      if (gv) gv.setAttribute("display", inR ? "none" : "inline");
      if (gp) gp.setAttribute("display", inR ? "inline" : "none");
    }
    tekenTouw(g);
  }
  function tekenTouw(g) {
    var L = H.L, k = L.k / 0.2, cx = L.cx;
    var gKey = H.layout === "smal" ? "gantry_smal" : "gantry_breed";
    var gp = PM[gKey].pts;
    var katX = L.cx + gp.katrol[0], katY = L.basis + gp.katrol[1];
    var lierX = L.cx + gp.lierTop[0], lierY = L.basis + gp.lierTop[1];
    var postX = L.cx + gp.postLTop[0], postY = L.basis + gp.postLTop[1];
    var hm = PM.haak;
    var hookSchaal = k * 0.68;
    var hookOog = hm.pts.oog[1] * hookSchaal;
    var hookBodem = (hm.y + hm.h) * hookSchaal;
    var kopY = g.kop[1];
    var minGap = 11 * k; /* ruime lucht tussen onderkant 3D-haak en bovenkant hoofd */
    var haakY, ogen = "";
    if (G.haak === "vast") {
      var speling = G.spanning ? 0 : 2.2 * k;
      haakY = kopY - minGap - hookBodem + speling;
      if (haakY + hookBodem > kopY - 8 * k) haakY = kopY - 8 * k - hookBodem;
      var hx = cx, hy = haakY + hookOog, hd = g.hoofd;
      function boog(doel) {
        var outX = doel[0] < hx ? hd.x - 7 * k : hd.x + hd.w + 7 * k;
        if (doel[0] < hx) outX = Math.min(outX, doel[0] - 5 * k);
        else outX = Math.max(outX, doel[0] + 5 * k);
        /* eerst op haakhoogte naar buiten (boven het hoofd), dan pas naar het schouderoog zakken */
        return "L" + outX.toFixed(1) + " " + hy.toFixed(1) + " Q" + outX.toFixed(1) + " " + (doel[1] - 3 * k).toFixed(1) + " " + doel[0].toFixed(1) + " " + doel[1].toFixed(1);
      }
      ogen = "M" + hx.toFixed(1) + " " + hy.toFixed(1) + " " + boog(g.oogL) + " M" + hx.toFixed(1) + " " + hy.toFixed(1) + " " + boog(g.oogR);
    } else {
      haakY = katY + 12 * k;
    }
    var lijn = "M" + lierX.toFixed(1) + " " + lierY.toFixed(1) + " L" + postX.toFixed(1) + " " + postY.toFixed(1) + " L" + katX.toFixed(1) + " " + katY.toFixed(1);
    var vert = "M" + katX.toFixed(1) + " " + katY.toFixed(1) + " L" + cx.toFixed(1) + " " + haakY.toFixed(1);
    ["touwlijn", "touwlijn-sh"].forEach(function (id) { var n = $(id); if (n) n.setAttribute("d", lijn); });
    ["touwVerticaal", "touwVerticaal-sh"].forEach(function (id) { var n = $(id); if (n) n.setAttribute("d", vert); });
    ["touwogen", "touwogen-sh"].forEach(function (id) { var n = $(id); if (n) n.setAttribute("d", ogen); });
    var hv = $("haak-vast"), hl = $("haak-los");
    if (hv) hv.setAttribute("opacity", G.haak === "vast" ? "1" : "0");
    if (hl) hl.setAttribute("opacity", G.haak === "vast" ? "0" : "1");
    $("haak").setAttribute("transform", "translate(" + cx.toFixed(1) + " " + haakY.toFixed(1) + ") scale(" + hookSchaal.toFixed(3) + ")");
    var r = 2.6 * L.k, so = $("schouderogen");
    if (so) {
      so.innerHTML = '<circle cx="' + g.oogL[0].toFixed(1) + '" cy="' + g.oogL[1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#F7F4EA" stroke="#2B3038" stroke-width="1.2"/>' +
        '<circle cx="' + g.oogR[0].toFixed(1) + '" cy="' + g.oogR[1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#F7F4EA" stroke="#2B3038" stroke-width="1.2"/>';
    }
    var y0 = L.beam - 6;
    $("touwhit").setAttribute("x", (cx - 14 * k).toFixed(1)); $("touwhit").setAttribute("y", y0); $("touwhit").setAttribute("width", (28 * k).toFixed(1)); $("touwhit").setAttribute("height", (haakY + hookBodem + 4 * k - y0).toFixed(1));
    $("touwsel").setAttribute("x", (cx - 16 * k).toFixed(1)); $("touwsel").setAttribute("y", y0); $("touwsel").setAttribute("width", (32 * k).toFixed(1)); $("touwsel").setAttribute("height", (haakY + hookBodem + 6 * k - y0).toFixed(1));
  }

  function boxOverlap(a, b) {
    return !!a && !!b && a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }
  function puntInBox(x, y, b, m) {
    m = m || 0;
    return x >= b.x - m && x <= b.x + b.width + m && y >= b.y - m && y <= b.y + b.height + m;
  }
  function puntenOpPad(d, stap) {
    var pts = [], cmds = String(d || "").trim();
    if (!cmds) return pts;
    var re = /([MLQ])([^MLQ]*)/g, m, cx = 0, cy = 0;
    function num(s) { return String(s).trim().split(/[\s,]+/).filter(Boolean).map(Number); }
    function lin(x0, y0, x1, y1) {
      var n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / stap));
      for (var i = 0; i <= n; i++) { var t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); }
    }
    function quad(x0, y0, x1, y1, x2, y2) {
      var n = Math.max(4, Math.ceil((Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1)) / stap));
      for (var i = 0; i <= n; i++) {
        var t = i / n, u = 1 - t;
        pts.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
      }
    }
    while ((m = re.exec(cmds))) {
      var a = num(m[2]);
      if (m[1] === "M" && a.length >= 2) { cx = a[0]; cy = a[1]; pts.push([cx, cy]); }
      else if (m[1] === "L") { for (var i = 0; i + 1 < a.length; i += 2) { lin(cx, cy, a[i], a[i + 1]); cx = a[i]; cy = a[i + 1]; } }
      else if (m[1] === "Q") { for (var j = 0; j + 3 < a.length; j += 4) { quad(cx, cy, a[j], a[j + 1], a[j + 2], a[j + 3]); cx = a[j + 2]; cy = a[j + 3]; } }
    }
    return pts;
  }
  function haakCheck() {
    var hoofdEl = $("g1hoofd"), haakEl = $("haak");
    var hoofd, haak, treffers = [];
    var hbVb = schermNaarViewBox(haakEl), hdVb = schermNaarViewBox(hoofdEl);
    if (hdVb) hoofd = { x: hdVb.x, y: hdVb.y, width: hdVb.w, height: hdVb.h };
    else { try { hoofd = hoofdEl ? hoofdEl.getBBox() : null; } catch (e) { hoofd = null; } }
    if (hbVb) haak = { x: hbVb.x, y: hbVb.y, width: hbVb.w, height: hbVb.h };
    else { try { haak = haakEl ? haakEl.getBBox() : null; } catch (e2) { haak = null; } }
    if (!hoofd || hoofd.width <= 0) return { ok: false, reden: "geen hoofdkader", hoofd: hoofd, haak: haak, treffers: ["geen hoofdkader"] };
    if (haak && haak.width > 0) {
      var marge = 1.2;
      var hb = { x: haak.x - marge, y: haak.y - marge, width: haak.width + 2 * marge, height: haak.height + 2 * marge };
      if (boxOverlap(hb, hoofd)) treffers.push("haak");
    }
    ["touwVerticaal", "touwogen"].forEach(function (id) {
      var n = $(id); if (!n) return;
      var d = n.getAttribute("d") || "";
      if (!d) return;
      puntenOpPad(d, 1.2).forEach(function (p) {
        if (puntInBox(p[0], p[1], hoofd, 0.4)) treffers.push(id);
      });
    });
    /* unieke labels */
    var gezien = {}, uniq = [];
    treffers.forEach(function (s) { if (!gezien[s]) { gezien[s] = 1; uniq.push(s); } });
    return { ok: uniq.length === 0, reden: uniq.length ? ("overlap: " + uniq.join(", ")) : "", hoofd: hoofd, haak: haak, treffers: uniq, hangt: G.hangt, haakStand: G.haak, frame: G.frame, spanning: G.spanning };
  }
  /* ---------- labels leggen (v0.7): binnen de viewBox, niet over elkaar, niet onder pillen/ballon, niet over panelen (#accuschema) ---------- */
  var TAG_ORDE = ["gantry", "accu", "remote", "begeleider", "helper", "g1", "touw"];
  var TAG_KAND = null;
  function tagKandidaten() {
    if (TAG_KAND) return TAG_KAND;
    var k = [];
    for (var dy = -100; dy <= 100; dy += 4) for (var dx = -180; dx <= 180; dx += 4) k.push([dx, dy, Math.abs(dx) + Math.abs(dy) * 1.5]);
    k.sort(function (a, b) { return a[2] - b[2]; });
    TAG_KAND = k; return k;
  }
  function tagElementen() {
    var uit = [];
    TAG_ORDE.forEach(function (id) {
      var g = H.svg ? H.svg.querySelector('[data-tag="' + id + '"]') : null;
      if (!g || g.closest('[display="none"]')) return;
      var r = g.querySelector("rect");
      uit.push({ id: id, g: g, w: parseFloat(r.getAttribute("width")), h: parseFloat(r.getAttribute("height")), top: parseFloat(r.getAttribute("y")) });
    });
    return uit;
  }
  function tagBox(it, cx, cy) { return { x: cx - it.w / 2, y: cy + it.top, w: it.w, h: it.h }; }
  function boxRaak(a, b, m) { return a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m; }
  /* HTML- of SVG-element -> box in viewBox-coördinaten. */
  function schermNaarViewBox(el) {
    if (!el || !H.svg || !H.svg.getScreenCTM) return null;
    var ctm = H.svg.getScreenCTM(); if (!ctm) return null;
    var r = el.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var inv = ctm.inverse(), p1 = new DOMPoint(r.left, r.top).matrixTransform(inv), p2 = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
    return { x: p1.x, y: p1.y, w: p2.x - p1.x, h: p2.y - p1.y };
  }
  /* Statuspillen, spreekballon, en vaste panelen (schema, bord): daar mag geen label over liggen. */
  function hudObstakels(zonderPillen) {
    var uit = [];
    if (H.bubbelBox) { var bb = $("bubbel"); if (bb && bb.getAttribute("opacity") === "1") uit.push(Object.assign({ soort: "ballon" }, H.bubbelBox)); }
    ["accuschema", "gantrybord"].forEach(function (id) {
      var n = $(id);
      if (!n || n.getAttribute("display") === "none" || (n.closest && n.closest('[display="none"]'))) return;
      var box = schermNaarViewBox(n);
      if (box) { box.soort = "paneel"; box.naam = id; uit.push(box); }
    });
    if (zonderPillen) return uit;
    var pillen = document.querySelectorAll(".hud .pil");
    for (var i = 0; i < pillen.length; i++) {
      var box = schermNaarViewBox(pillen[i]);
      if (box) { box.soort = "pil"; uit.push(box); }
    }
    return uit;
  }
  function legTags() {
    var L = H.L; if (!L || !H.svg || !H.anker) return;
    var vb = L.vb, M = 2, items = tagElementen(), obst = hudObstakels(), geplaatst = [], kand = tagKandidaten();
    items.forEach(function (it) {
      var a = H.anker[it.id] || [0, 0], kies = null, noodgreep = null;
      for (var i = 0; i < kand.length; i++) {
        var cx = a[0] + kand[i][0], cy = a[1] + kand[i][1], b = tagBox(it, cx, cy);
        if (b.x < vb[0] + M || b.y < vb[1] + M || b.x + b.w > vb[0] + vb[2] - M || b.y + b.h > vb[1] + vb[3] - M) continue;
        if (geplaatst.some(function (o) { return boxRaak(b, o, M); })) continue;
        if (!noodgreep) noodgreep = [cx, cy, b];
        if (obst.some(function (o) { return boxRaak(b, o, 2); })) continue;
        kies = [cx, cy, b]; break;
      }
      kies = kies || noodgreep || [Math.max(vb[0] + it.w / 2 + M, Math.min(vb[0] + vb[2] - it.w / 2 - M, a[0])), a[1], tagBox(it, a[0], a[1])];
      it.g.setAttribute("transform", "translate(" + kies[0].toFixed(1) + " " + kies[1].toFixed(1) + ")");
      geplaatst.push(kies[2]);
    });
  }
  /* Controle voor tests: elk zichtbaar label ligt binnen de viewBox, past om zijn tekst, raakt geen ander label en geen statuspil. */
  function tagCheck(opties) {
    opties = opties || {};
    var L = H.L, uit = { ok: true, problemen: [], tags: [] };
    if (!L || !H.svg) return { ok: false, problemen: ["geen scène"], tags: [] };
    var vb = L.vb, items = tagElementen(), boxen = [], obst = hudObstakels(opties.zonderPillen);
    items.forEach(function (it) {
      var m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(it.g.getAttribute("transform") || "");
      var cx = m ? parseFloat(m[1]) : 0, cy = m ? parseFloat(m[2]) : 0, b = tagBox(it, cx, cy);
      var tekst = it.g.querySelector("text"), tw = tekst && tekst.getBBox ? tekst.getBBox().width : 0;
      uit.tags.push({ id: it.id, x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: b.w, h: b.h, tekstBreedte: +tw.toFixed(1) });
      if (b.x < vb[0] - 0.01 || b.y < vb[1] - 0.01 || b.x + b.w > vb[0] + vb[2] + 0.01 || b.y + b.h > vb[1] + vb[3] + 0.01) uit.problemen.push(it.id + " buiten de beeldrand");
      if (tw > b.w - 6) uit.problemen.push(it.id + " tekst past niet in het label (" + tw.toFixed(1) + " > " + (b.w - 6) + ")");
      boxen.push({ id: it.id, b: b });
      obst.forEach(function (o) {
        if (!boxRaak(b, o, 0)) return;
        if (o.soort === "paneel") uit.problemen.push(it.id + " ligt over een paneel (" + (o.naam || "schema") + ")");
        else uit.problemen.push(it.id + " ligt onder een statuspil of ballon");
      });
    });
    for (var i = 0; i < boxen.length; i++) for (var j = i + 1; j < boxen.length; j++) if (boxRaak(boxen[i].b, boxen[j].b, 0)) uit.problemen.push(boxen[i].id + " overlapt " + boxen[j].id);
    uit.ok = uit.problemen.length === 0;
    return uit;
  }
  function plaatsPersonen() {
    var L = H.L;
    var t = G.touwbed === "in" ? L.touwIn : L.touwUit;
    zetPersoon("touwbed", t[0], t[1], t[2], t[0] > L.cx);
    $("touwbed").setAttribute("display", G.touwbed === "weg" ? "none" : "inline");
    var tg = document.querySelector('[data-tag="touw"]');
    if (tg) { tg.setAttribute("display", G.touwbed === "weg" ? "none" : "inline"); if (H.anker) H.anker.touw = [Math.max(28, t[0] + 10), t[1] - 99 * t[2] - 10]; }
    zetPersoon("begeleider", L.beg[0], L.beg[1], L.beg[2], L.beg[0] > L.cx);
    zetPersoon("helper", L.helper[0], L.helper[1], L.helper[2], L.helper[0] > L.cx);
    // hand van de touwbediener aan het touw
    var inn = $("tarmRin"), uit = $("tarmRuit");
    if (inn && uit) {
      inn.setAttribute("display", G.touwbed === "in" ? "inline" : "none");
      uit.setAttribute("display", G.touwbed === "in" ? "none" : "inline");
    }
    legTags();
  }

  function bubbelVorm(x, y, tekst) {
    var w = Math.max(34, tekst.length * 5.4 + 14), h = 16, l = x - w / 2, tp = y - h - 7;
    return { d: "M" + l + " " + tp + " h" + w + " a5 5 0 0 1 5 5 v" + (h - 10) + " a5 5 0 0 1 -5 5 h-" + (w / 2 - 5) + " l-5 6 l-1 -6 h-" + (w / 2 - 6) + " a5 5 0 0 1 -5 -5 v-" + (h - 10) + " a5 5 0 0 1 5 -5z", tx: x, ty: tp + 11.5, box: { x: l - 1, y: tp - 1, w: w + 7, h: h + 8 } };
  }

  var API = {
    kiesLayout: function () { return window.innerWidth < 600 ? "smal" : "breed"; },
    bouw: function (container, layout) {
      H.layout = layout; H.L = LAYOUTS[layout];
      container.innerHTML = bouwSvg(H.L);
      H.svg = container.querySelector("svg");
      var LL = H.L; H.bubbelBox = null;
      H.anker = { gantry: LL.tags.gantry.slice(), accu: LL.tags.accu.slice(), remote: LL.tags.remote.slice(), g1: [LL.cx, 60], touw: [LL.touwIn[0], 60],
        begeleider: [LL.tags.beg[0], LL.beg[1] - 99 * LL.beg[2] - 10 + LL.tags.beg[1]], helper: [LL.tags.helper[0], LL.helper[1] - 99 * LL.helper[2] - 10 + LL.tags.helper[1]] };
      G.voetY = H.L.voetVloer;
      plaatsPersonen(); tekenG1();
    },
    /* Wereld -> beeld. w: { hangt, haak, spanning, frame, dx, touwbed, accu ("kar"|"robot"|"lader"), remote, helper } */
    zet: function (w) {
      var L = H.L; if (!L) return;
      G.frame = w.frame; G.dx = w.dx || 0; G.hangt = !!w.hangt; G.haak = w.haak; G.spanning = !!w.spanning; G.touwbed = w.touwbed;
      G.accu = w.accu || "kar"; G.accuAan = !!w.accuAan; G.accuLeeg = !!w.accuLeeg;
      G.voetY = G.hangt ? (L.voetHang - (VOET.slap - VOET[G.frame]) * L.k * (G.frame === "slap" ? 0 : 1)) : L.voetVloer;
      if (G.hangt) { // hangend: de ogen blijven op dezelfde hoogte, dus de voeten volgen het frame
        var oogY = L.voetHang - (VOET.slap - BEELD.oogY) * L.k;
        G.voetY = oogY + (VOET[G.frame] - BEELD.oogY) * L.k;
      }
      tekenG1(); plaatsPersonen();
      var acc = $("accupos"); if (acc) acc.setAttribute("display", w.accu === "robot" ? "none" : "inline");
      if (acc) {
        var kk = L.kar;
        if (w.accu === "lader") acc.setAttribute("transform", "translate(" + (kk[0] - 12 * kk[2]) + " " + (kk[1] - 14 * kk[2]) + ") scale(" + (kk[2] * 0.9) + ")");
        else acc.setAttribute("transform", "translate(" + (kk[0] - 12 * kk[2]) + " " + (kk[1] - 42 * kk[2]) + ") scale(" + (kk[2] * 1.1) + ")");
      }
      var inR = w.accu === "robot", za = $("zijaccu"), zv = $("zijvak"), zp = $("zijpijl");
      if (za) za.setAttribute("display", inR ? "inline" : "none");
      if (zv) zv.setAttribute("display", inR ? "none" : "inline");
      if (zp) zp.setAttribute("display", inR ? "none" : "inline");
      zetPackLeds("zijpack", inR && w.accuAan, inR && w.accuLeeg);
      zetPackLeds("g1pack", inR && w.accuAan, inR && w.accuLeeg);
      zetPackLeds("karpack", !inR && w.accu !== "lader", false);
      var rl = $("rled"); if (rl) rl.setAttribute("fill", w.remote ? "#1A9C3E" : "#8A96A3");
      var hp = $("helper"); if (hp) hp.setAttribute("display", w.helper ? "inline" : "none");
      var ht = $("helpertag"); if (ht) ht.setAttribute("display", w.helper ? "inline" : "none");
      var rem = H.svg ? H.svg.querySelectorAll(".rem") : [];
      for (var i = 0; i < rem.length; i++) rem[i].setAttribute("opacity", w.remGezien ? "1" : ".9");
    },
    /* Overgang tussen frames (bv. slap -> klaar) of hoogte (zakken/omhoog) met een korte animatie. */
    beweeg: function (van, naar, ms, klaar) {
      var L = H.L; if (!L) { if (klaar) klaar(); return; }
      var reeks = { "slap>klaar": ["t33", "t66", "klaar"], "klaar>slap": ["t66", "t33", "slap"], "t33>slap": ["slap"] }[van.frame + ">" + naar.frame];
      var dy0 = van.hangt ? 1 : 0, dy1 = naar.hangt ? 1 : 0, dx0 = van.dx || 0, dx1 = naar.dx || 0;
      var basis = JSON.parse(JSON.stringify(naar));
      if (dy0 !== dy1 || dx0 !== dx1) {
        var y0, y1, oogY = L.voetHang - (VOET.slap - BEELD.oogY) * L.k;
        y0 = dy0 ? oogY + (VOET[van.frame] - BEELD.oogY) * L.k : L.voetVloer;
        y1 = dy1 ? oogY + (VOET[naar.frame] - BEELD.oogY) * L.k : L.voetVloer;
        API.zet(van);
        G.hangt = true; // tijdens de beweging: positie uit de tween
        tween(ms, function (k) {
          G.voetY = y0 + (y1 - y0) * k; G.dx = dx0 + (dx1 - dx0) * k; G.frame = naar.frame;
          if (van.stap) G.frame = Math.floor(k * 6) % 2 ? "stapL" : "stapR";
          tekenG1();
        }, function () { API.zet(basis); if (klaar) klaar(); });
        return;
      }
      if (!reeks || !dur(ms)) { API.zet(basis); if (klaar) klaar(); return; }
      var i = 0, w = JSON.parse(JSON.stringify(van));
      (function volgende() {
        if (i >= reeks.length) { API.zet(basis); if (klaar) klaar(); return; }
        w.frame = reeks[i++]; API.zet(w); later(volgende, ms / reeks.length);
      })();
    },
    stappen: function (aan, w) {
      if (H.stapTimer) { clearInterval(H.stapTimer); H.stapTimer = null; }
      if (!aan || reduced || H.snel) return;
      var n = 0;
      H.stapTimer = setInterval(function () { var c = JSON.parse(JSON.stringify(w)); c.frame = n++ % 2 ? "stapL" : "stapR"; API.zet(c); }, 420);
    },
    bubbel: function (wie, tekst, ms) {
      var L = H.L, b = $("bubbel"); if (!b || !L) return;
      var p = wie === "touw" ? (G.touwbed === "in" ? L.touwIn : L.touwUit) : wie === "helper" ? L.helper : L.beg;
      var x = p[0], y = p[1] - 99 * p[2] - 20;
      x = Math.max(L.vb[0] + 40, Math.min(L.vb[2] - 40, x));
      var v = bubbelVorm(x, y, tekst);
      $("bubbelvorm").setAttribute("d", v.d); var t = $("bubbeltekst"); t.textContent = tekst; t.setAttribute("x", v.tx); t.setAttribute("y", v.ty);
      b.setAttribute("opacity", "1"); b.classList.remove("pop"); void b.getBBox; b.classList.add("pop");
      H.bubbelBox = v.box; legTags();
      if (ms) toonLater(function () { b.setAttribute("opacity", "0"); H.bubbelBox = null; legTags(); }, ms);
    },
    geluid: function (tekst, waar, ms) {
      var g = g1Geo(), n = $("geluid"); if (!n) return;
      var p = waar === "enkel" ? [g.enkel[0] + 34, g.enkel[1] - 4] : waar === "remote" ? [H.L.kar[0] + 16 * H.L.kar[2], H.L.kar[1] - 66 * H.L.kar[2]] : [g.kop[0] + 36, g.kop[1] + 40];
      p[0] = Math.min(H.L.vb[2] - 30, p[0]);
      $("geluidtekst").textContent = tekst;
      n.setAttribute("transform", "translate(" + p[0].toFixed(1) + " " + p[1].toFixed(1) + ")"); n.setAttribute("opacity", "1");
      toonLater(function () { n.setAttribute("opacity", "0"); }, ms || 1600);
    },
    handOp: function () {
      zetFiguur("beg", "b", "beg_op");
      toonLater(function () { zetFiguur("beg", "b", "beg_rust"); }, 1500);
    },
    duim: function () {
      zetFiguur("beg", "b", "beg_duim");
      toonLater(function () { zetFiguur("beg", "b", "beg_rust"); }, 1200);
    },
    wiebel: function () {
      var n = $("g1lijf"); if (!n || reduced || H.snel) return;
      var g = g1Geo(), cx = g.x + g.w / 2, cy = g.y + 20;
      var hoeken = [3, -3, 2, -2, 0], i = 0;
      (function st() { n.setAttribute("transform", "rotate(" + hoeken[i] + " " + cx.toFixed(1) + " " + cy.toFixed(1) + ")"); if (++i < hoeken.length) later(st, 90); })();
    },
    puls: function () { var z = $("zonevlak"); if (z) { z.classList.remove("puls"); void z.getBBox; z.classList.add("puls"); } },
    gekozen: function (id) {
      var objs = H.svg ? H.svg.querySelectorAll(".obj") : [];
      for (var i = 0; i < objs.length; i++) objs[i].classList.toggle("gekozen", objs[i].getAttribute("data-obj") === id);
    },
    stopAlles: function () { timers.forEach(clearTimeout); timers = []; if (H.anim) cancelAnimationFrame(H.anim); H.anim = null; if (H.stapTimer) clearInterval(H.stapTimer); H.stapTimer = null; },
    frame: function () { return G.frame; },
    geo: function () { return g1Geo(); },
    haakCheck: function () { return haakCheck(); },
    legTags: function () { legTags(); },
    tagCheck: function (o) { return tagCheck(o); }
  };
  Object.defineProperty(API, "snel", { set: function (b) { H.snel = !!b; }, get: function () { return H.snel; } });
  window.GANTRY = API;
})();
