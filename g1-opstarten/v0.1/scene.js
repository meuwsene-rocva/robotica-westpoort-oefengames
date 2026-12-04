/* OG-02 v0.1 · Gantry-illustratie (inline SVG + lokale WebP-renders, geen netwerk).
   Twee indelingen: «breed» (>= 600 px) en «smal» (telefoon, ingezoomd en hoger).
   G1: renders van het officiële G1-model (unitree_ros robots/g1_description, g1_29dof_rev_1_0, commit de7f712),
   BSD 3-Clause, Copyright (c) 2016-2022 HangZhou YuShu TECHNOLOGY CO.,LTD. ("Unitree Robotics").
   Gemaakt op de box met tools/g1_frames.py (houdingen) + tools/render-g1/ (three.js, alleen tijdens de build).
   Houdingen slap, klaar, tussenstanden en stappen zijn EIGEN didactische houdingen (geen Unitree-pose).
   Gantry, touw, haak, accu, afstandsbediening en personen: eigen tekening, schematisch, niet op schaal.
   De plek van het accuvak is niet ingetekend (niet bevestigd): «klik» + status tonen dat de accu erin zit.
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

  /* Render-ankers (beeldpixels in img/g1_*.webp, 269 x 596), uit tools/render-g1/meta-v0.1.json */
  var BEELD = { w: 269, h: 596, cx: 134.4, oogY: 73.5 };
  var VOET = { slap: 582.8, t33: 575.9, t66: 566.1, klaar: 553.7, stapL: 553.7, stapR: 553.7 };
  var OOG = { L: [153.1, 71.4], R: [94.6, 75.7] };
  var ENKEL = { L: [170, 540], R: [88, 547] };
  var FRAMES = ["slap", "t33", "t66", "klaar", "stapL", "stapR"];

  var LAYOUTS = {
    breed: { vb: [0, 0, 400, 220], vloer: 118, cx: 200, beam: 20, postL: 146, postR: 254, basis: 206, k: 0.2, voetVloer: 204, voetHang: 190, touwLen: 22,
      zone: [94, 176, 214, 38], touwIn: [126, 212, 1.25], touwUit: [316, 214, 1.25], beg: [58, 216, 1.25], kar: [376, 178, 1], helper: [14, 218, 1.22],
      ramen: [[214, 26, 0, 0]], bord: [16, 20],
      tags: { gantry: [254, 12], accu: [360, 114], remote: [380, 97], beg: [54, 0], helper: [30, 14] } },
    smal: { vb: [0, 0, 300, 300], vloer: 128, cx: 150, beam: 22, postL: 88, postR: 212, basis: 288, k: 0.3, voetVloer: 282, voetHang: 268, touwLen: 30,
      zone: [52, 250, 196, 46], touwIn: [66, 298, 1.35], touwUit: [18, 298, 1.35], beg: [270, 299, 1.35], kar: [262, 152, 0.85], helper: [232, 300, 1.35],
      bord: [-200, 0],
      tags: { gantry: [240, 40], accu: [244, 92], remote: [258, 74], beg: [276, 0], helper: [222, 16] } }
  };

  function tag(x, y, tekst, obj) {
    var smal = H.layout === "smal", w = Math.round(tekst.length * (smal ? 6.3 : 5.3) + 12), hh = smal ? 17 : 15;
    return '<g class="tag obj" data-obj="' + obj + '" data-tag="' + obj + '" transform="translate(' + x + " " + y + ')">' +
      '<rect x="' + (-w / 2) + '" y="' + (-hh / 2 - 0.5) + '" width="' + w + '" height="' + hh + '" rx="' + (hh / 2) + '" fill="#fff" fill-opacity=".94" stroke="#36404D" stroke-width=".8"/>' +
      '<text x="0" y="' + (smal ? 3.5 : 3) + '" text-anchor="middle" class="taglabel">' + tekst + "</text></g>";
  }
  function schaduw(rx, ry) { return '<ellipse cx="0" cy="0" rx="' + rx + '" ry="' + ry + '" fill="url(#gSchaduw)"/>'; }

  function persoon(o) {
    // oorsprong = tussen de voeten. Hoogte ~ 99.
    var s = schaduw(20, 5);
    s += '<path d="M-9 -38 L-10 -4 L-3 -4 L-1 -30 L1 -30 L3 -4 L10 -4 L9 -38 Z" fill="' + o.broek + '"/>';
    s += '<rect x="-12" y="-6" width="10" height="6" rx="3" fill="#1B2230"/><rect x="2" y="-6" width="10" height="6" rx="3" fill="#1B2230"/>';
    s += '<path d="M-13 -66 Q-14 -74 -6 -75 L6 -75 Q14 -74 13 -66 L11 -36 L-11 -36 Z" fill="' + o.shirt + '"/>';
    if (o.hesje) {
      s += '<path d="M-12 -66 Q-13 -73 -6 -74 L-2 -74 L-3 -36 L-11 -36 Z M12 -66 Q13 -73 6 -74 L2 -74 L3 -36 L11 -36 Z" fill="url(#gHesje)"/>';
      s += '<rect x="-12" y="-52" width="24" height="3" fill="#E9EEF3"/><rect x="-11.5" y="-45" width="23" height="3" fill="#E9EEF3"/>';
    }
    if (o.handschoen) s += '<rect x="-12" y="-60" width="24" height="3" fill="' + o.handschoen + '" opacity=".0"/>';
    s += '<g id="' + o.id + 'armL"><path d="M-11 -70 Q-17 -56 -16 -44" stroke="' + o.shirt + '" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="-16" cy="-42" r="3.2" fill="' + o.huid + '"/></g>';
    s += '<g id="' + o.id + 'armR"><path d="M11 -70 Q17 -56 16 -44" stroke="' + o.shirt + '" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="16" cy="-42" r="3.4" fill="' + o.huid + '"/></g>';
    s += '<rect x="-3" y="-80" width="6" height="6" fill="' + o.huid + '"/><circle cx="0" cy="-87" r="9" fill="' + o.huid + '"/>';
    s += '<path d="' + (o.haar === "kort" ? "M-9 -88 Q-10 -98 0 -98 Q10 -98 9 -88 Q6 -93 0 -93 Q-6 -93 -9 -88Z" : "M-9.5 -86 Q-11 -99 0 -99 Q11 -99 9.5 -86 L9 -80 Q7 -90 0 -92 Q-7 -90 -9 -80Z") + '" fill="' + o.haarkleur + '"/>';
    s += '<circle cx="' + (o.kijk || 3) + '" cy="-87" r="1.1" fill="#1B2230"/><circle cx="' + ((o.kijk || 3) + 4) + '" cy="-87" r="1.1" fill="#1B2230"/>';
    return s;
  }

  function achtergrond(L) {
    var v = L.vloer, s = "", W = L.vb[2], Hh = L.vb[3];
    s += '<rect x="-800" y="-800" width="2000" height="' + (800 + v) + '" fill="#E7ECF1"/><rect x="-800" y="-800" width="2000" height="' + (800 + v) + '" fill="url(#gMuur)"/>';
    var r = H.layout === "smal" ? [[10, 44, 56, 46]] : [[22, 26, 60, 50], [300, 20, 60, 50]];
    r.forEach(function (q) {
      s += '<rect x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '" rx="3" fill="#36404D"/>' +
        '<rect x="' + (q[0] + 3) + '" y="' + (q[1] + 3) + '" width="' + (q[2] - 6) + '" height="' + (q[3] - 6) + '" fill="url(#gRaam)"/>' +
        '<rect x="' + (q[0] + q[2] / 2 - 1.5) + '" y="' + q[1] + '" width="3" height="' + q[3] + '" fill="#36404D"/>';
    });
    // wandbord met R-logo (alleen breed)
    if (H.layout !== "smal") s += '<g transform="translate(290 80)"><rect width="60" height="22" rx="3" fill="#1F2A3A"/>' +
      '<g transform="translate(5 4) scale(.062)" fill="#E4002B"><path d="M0 0H149L202 53V102L133 140V54H0Z"/><path d="M0 78H60V220H0Z"/><path d="M70 80L212 220H128L70 162Z"/></g>' +
      '<text x="22" y="14" class="bordtekst">GANTRY</text></g>';
    s += '<rect x="-800" y="' + (v - 3) + '" width="2000" height="4" fill="#E4002B" opacity=".85"/>';
    s += '<rect x="-800" y="' + v + '" width="2000" height="800" fill="url(#gVloer)"/><rect x="-800" y="' + v + '" width="2000" height="10" fill="url(#gPlint)"/>';
    for (var i = -6; i <= 6; i++) s += '<line x1="' + (W / 2 + i * 34) + '" y1="' + v + '" x2="' + (W / 2 + i * 70) + '" y2="' + (Hh + 20) + '" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>';
    return s;
  }

  function zoneSvg(L) {
    var z = L.zone;
    return '<g id="zone"><rect id="zonevlak" x="' + z[0] + '" y="' + z[1] + '" width="' + z[2] + '" height="' + z[3] + '" rx="10" fill="#E4002B" fill-opacity=".08" stroke="#B00021" stroke-width="1.4" stroke-dasharray="6 4"/>' +
      '<text x="' + (z[0] + z[2] / 2 + 40) + '" y="' + (z[1] + z[3] - 5) + '" text-anchor="start" class="vloertekst">ZONE</text></g>';
  }

  function gantrySvg(L) {
    var s = "", y0 = L.beam, yb = L.basis, a = L.postL, b = L.postR;
    s += '<g id="gantry" class="obj" data-obj="gantry" tabindex="-1">';
    s += '<rect class="sel" x="' + (a - 10) + '" y="' + (y0 - 8) + '" width="' + (b - a + 20) + '" height="' + (yb - y0 + 16) + '" rx="8"/>';
    // staanders, ligger, voeten, schoren
    [a, b].forEach(function (x) {
      s += '<rect x="' + (x - 3.5) + '" y="' + y0 + '" width="7" height="' + (yb - y0) + '" rx="1.5" fill="#36404D"/><rect x="' + (x - 3.5) + '" y="' + y0 + '" width="2.2" height="' + (yb - y0) + '" fill="#5B6676"/>';
      s += '<rect x="' + (x - 18) + '" y="' + (yb - 4) + '" width="36" height="6" rx="2" fill="#2B3038"/>';
      [x - 14, x + 14].forEach(function (w) { s += '<circle cx="' + w + '" cy="' + (yb + 5) + '" r="4" fill="#1B2230"/><circle cx="' + w + '" cy="' + (yb + 5) + '" r="1.4" fill="#8A96A3"/><rect class="rem" x="' + (w - 1.5) + '" y="' + (yb - 1) + '" width="3" height="4" fill="#F2B705"/>'; });
      s += '<line x1="' + x + '" y1="' + (y0 + 20) + '" x2="' + (x + (x < L.cx ? 16 : -16)) + '" y2="' + (y0 + 4) + '" stroke="#36404D" stroke-width="3"/>';
    });
    s += '<rect x="' + (a - 6) + '" y="' + (y0 - 6) + '" width="' + (b - a + 12) + '" height="8" rx="2" fill="#2B3038"/>';
    // katrol
    s += '<circle cx="' + L.cx + '" cy="' + (y0 + 4) + '" r="4.5" fill="#5B6676" stroke="#1B2230" stroke-width="1"/><circle cx="' + L.cx + '" cy="' + (y0 + 4) + '" r="1.4" fill="#1B2230"/>';
    s += "</g>";
    return s;
  }

  function g1Svg() {
    var s = '<g id="g1" class="obj" data-obj="g1" tabindex="-1">';
    s += '<rect class="sel" id="g1sel" x="0" y="0" width="10" height="10" rx="8"/>';
    s += '<ellipse id="g1schaduw" cx="0" cy="0" rx="22" ry="4" fill="url(#gSchaduw)"/>';
    s += '<g id="g1lijf"><rect id="g1hit" x="0" y="0" width="10" height="10" fill="#fff" fill-opacity="0"/>';
    FRAMES.forEach(function (f) { s += '<image id="g1f-' + f + '" class="g1frame" href="img/g1_' + f + '.webp" x="0" y="0" width="10" height="10" preserveAspectRatio="none" opacity="0"/>'; });
    s += "</g></g>";
    return s;
  }

  function touwSvg() {
    return '<g id="touwgroep" class="obj" data-obj="touw" tabindex="-1"><rect class="sel" id="touwsel" x="0" y="0" width="10" height="10" rx="6"/>' +
      '<path id="touwlijn" d="" stroke="#C98A2B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path id="touwogen" d="" stroke="#C98A2B" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<g id="haak"><path d="M0 -6 V2 M0 2 Q-5 2 -5 7 Q-5 12 0 12 Q5 12 5 7" stroke="#36404D" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="-3" y="-9" width="6" height="5" rx="1" fill="#2B3038"/></g>' +
      '<rect id="touwhit" x="0" y="0" width="10" height="10" fill="#fff" fill-opacity="0"/></g>';
  }

  function karSvg() {
    // kar met accu, afstandsbediening en laadplek (eigen tekeningen, geen productfoto's)
    var s = schaduw(30, 4);
    s += '<rect x="-30" y="-42" width="60" height="5" rx="1.5" fill="#36404D"/><rect x="-27" y="-37" width="3" height="34" fill="#5B6676"/><rect x="24" y="-37" width="3" height="34" fill="#5B6676"/>' +
      '<rect x="-30" y="-14" width="60" height="4" rx="1.5" fill="#5B6676"/><circle cx="-24" cy="-1" r="3" fill="#1B2230"/><circle cx="24" cy="-1" r="3" fill="#1B2230"/>';
    // laadplek op de onderste plank
    s += '<g id="lader"><rect x="-22" y="-22" width="22" height="8" rx="1.5" fill="#1C2026"/><circle cx="-4" cy="-18" r="1.6" fill="#1A9C3E"/><text x="12" y="-16" class="kleintekst">LAAD</text></g>';
    return s;
  }
  function accuSvg() {
    return '<g id="accu" class="obj" data-obj="accu" tabindex="-1"><rect class="sel" x="-16" y="-20" width="32" height="24" rx="5"/>' +
      '<g id="accuvorm"><rect x="-12" y="-14" width="24" height="13" rx="2" fill="#D6DBE0" stroke="#36404D" stroke-width=".9"/><rect x="-6" y="-17" width="12" height="3.5" rx="1" fill="#36404D"/>' +
      '<g fill="#1A9C3E"><rect x="-8" y="-9" width="3" height="4"/><rect x="-4" y="-9" width="3" height="4"/><rect x="0" y="-9" width="3" height="4"/><rect x="4" y="-9" width="3" height="4"/></g></g></g>';
  }
  function remoteSvg() {
    return '<g id="remote" class="obj" data-obj="remote" tabindex="-1"><rect class="sel" x="-17" y="-16" width="34" height="20" rx="5"/>' +
      '<path d="M-13 -2 Q-15 -10 -9 -11 L9 -11 Q15 -10 13 -2 Q12 2 8 1 L4 -3 L-4 -3 L-8 1 Q-12 2 -13 -2Z" fill="#2B2F36"/>' +
      '<circle cx="-7" cy="-7" r="2" fill="#555"/><circle cx="7" cy="-7" r="2" fill="#555"/><circle id="rled" cx="3" cy="-9.5" r="1.1" fill="#8A96A3"/></g>';
  }

  function bouwSvg(L) {
    var s = '<svg xmlns="' + NS + '" viewBox="' + L.vb.join(" ") + '" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="scenetitel">';
    s += '<title id="scenetitel">De G1 in de gantry, met touw en haak, de touwbediener, de begeleider en een kar met accu en afstandsbediening</title>';
    s += "<defs>" +
      '<linearGradient id="gMuur" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#EEF2F6" stop-opacity="0"/><stop offset="1" stop-color="#C9D2DC"/></linearGradient>' +
      '<linearGradient id="gVloer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9C3CE"/><stop offset=".25" stop-color="#CCD4DD"/><stop offset="1" stop-color="#D8DEE5"/></linearGradient>' +
      '<linearGradient id="gPlint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2A3A" stop-opacity=".28"/><stop offset="1" stop-color="#1F2A3A" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="gRaam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9E8F5"/><stop offset="1" stop-color="#A9C3DA"/></linearGradient>' +
      '<radialGradient id="gSchaduw"><stop offset="0" stop-color="#1B2230" stop-opacity=".38"/><stop offset="1" stop-color="#1B2230" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gHesje" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD84A"/><stop offset="1" stop-color="#F2B705"/></linearGradient>' +
      "</defs>";
    s += achtergrond(L) + zoneSvg(L);
    s += '<g id="kar" class="obj" data-obj="accu" transform="translate(' + L.kar[0] + " " + L.kar[1] + ") scale(" + L.kar[2] + ')">' + karSvg() + "</g>";
    s += '<g id="accupos" transform="translate(' + (L.kar[0] - 12 * L.kar[2]) + " " + (L.kar[1] - 42 * L.kar[2]) + ") scale(" + (L.kar[2] * 1.1) + ')">' + accuSvg() + "</g>";
    s += '<g id="remotepos" transform="translate(' + (L.kar[0] + 16 * L.kar[2]) + " " + (L.kar[1] - 42 * L.kar[2]) + ") scale(" + (L.kar[2] * 1.05) + ')">' + remoteSvg() + "</g>";
    s += gantrySvg(L) + g1Svg() + touwSvg();
    s += '<g id="touwbed" class="obj" data-obj="touw" tabindex="-1"><rect class="sel" x="-20" y="-104" width="40" height="108" rx="8"/>' + persoon({ id: "t", shirt: "#2F6F8F", broek: "#2B3038", huid: "#C98E6B", haar: "kort", haarkleur: "#2A1E16", hesje: false }) + "</g>";
    s += '<g id="begeleider" class="obj" data-obj="begeleider" tabindex="-1"><rect class="sel" x="-20" y="-104" width="40" height="108" rx="8"/>' + persoon({ id: "b", shirt: "#36404D", broek: "#1F2A3A", huid: "#E0B593", haar: "lang", haarkleur: "#5A3A22", hesje: true, kijk: -7 }) + "</g>";
    s += '<g id="helper" class="obj" data-obj="helper" tabindex="-1" display="none"><rect class="sel" x="-20" y="-104" width="40" height="108" rx="8"/>' + persoon({ id: "h", shirt: "#3E7D4F", broek: "#2B3038", huid: "#8D5B3E", haar: "kort", haarkleur: "#1B1410" }) + "</g>";
    s += '<g id="geluid" opacity="0"><rect x="-26" y="-9" width="52" height="15" rx="7.5" fill="#fff" stroke="#36404D" stroke-width=".8"/><text id="geluidtekst" x="0" y="2" text-anchor="middle" class="bubbeltekst">tik</text></g>';
    s += '<g id="bubbel" opacity="0"><path id="bubbelvorm" d="" fill="#fff" stroke="#36404D" stroke-width=".9"/><text id="bubbeltekst" x="0" y="0" text-anchor="middle" class="bubbeltekst"></text></g>';
    s += '<g id="tags">' + tag(L.tags.gantry[0], L.tags.gantry[1], "Gantry", "gantry") + tag(0, 0, "Touwbediener", "touw") +
      '<g id="g1tag">' + tag(0, 0, "G1", "g1") + "</g>" + tag(L.tags.accu[0], L.tags.accu[1], "Accu", "accu") + tag(L.tags.remote[0], L.tags.remote[1], "Afstandsbediening", "remote") +
      tag(L.tags.beg[0], L.beg[1] - 99 * L.beg[2] - 10 + L.tags.beg[1], "Begeleider", "begeleider") + '<g id="helpertag" display="none">' + tag(L.tags.helper[0], L.helper[1] - 99 * L.helper[2] - 10 + L.tags.helper[1], "Medestudent", "helper") + "</g></g>";
    s += "</svg>";
    return s;
  }

  /* ---------- toestand en tekenen ---------- */
  function $(id) { return document.getElementById(id); }
  function zet(id, x, y, s) { var n = $(id); if (n) n.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")" + (s != null ? " scale(" + s + ")" : "")); }
  function tween(ms, fn, klaar) {
    var d = dur(ms);
    if (!d) { fn(1); if (klaar) klaar(); return; }
    var t0 = null;
    function stap(t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / d); fn(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k < 1) H.anim = requestAnimationFrame(stap); else { H.anim = null; if (klaar) klaar(); } }
    H.anim = requestAnimationFrame(stap);
  }

  /* Huidige geometrie van de G1: x-verschuiving, voet-y en of hij aan het touw hangt. */
  var G = { frame: "slap", dx: 0, voetY: 0, hangt: false, haak: "los", spanning: false, touwbed: "in" };
  function g1Geo() {
    var L = H.L, k = L.k, f = G.frame;
    var x = L.cx + G.dx - BEELD.cx * k, y = G.voetY - VOET[f] * k;
    return { x: x, y: y, w: BEELD.w * k, h: BEELD.h * k, oogL: [x + OOG.L[0] * k, y + OOG.L[1] * k], oogR: [x + OOG.R[0] * k, y + OOG.R[1] * k],
      enkel: [x + (ENKEL.L[0] + ENKEL.R[0]) / 2 * k, y + (ENKEL.L[1] + ENKEL.R[1]) / 2 * k], kop: [x + BEELD.cx * k, y + 14 * k] };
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
    var gt = $("g1tag"); if (gt) gt.setAttribute("transform", "translate(" + (g.x + g.w * 0.82).toFixed(1) + " " + (g.y + g.h * 0.32).toFixed(1) + ")");
    tekenTouw(g);
  }
  function tekenTouw(g) {
    var L = H.L, k = L.k / 0.2, cx = L.cx, top = L.beam + 4, haakY, lijn, ogen = "";
    var mid = [(g.oogL[0] + g.oogR[0]) / 2, (g.oogL[1] + g.oogR[1]) / 2];
    if (G.haak === "vast") {
      haakY = mid[1] - L.touwLen + (G.spanning ? 0 : 3 * k);
      var hx = cx + G.dx * 0;
      var sag = G.spanning ? 0 : 5 * k;
      ogen = "M" + hx + " " + (haakY + 12 * k * 0.9) + " Q" + ((hx + g.oogL[0]) / 2 + 1) + " " + ((haakY + g.oogL[1]) / 2 + sag) + " " + g.oogL[0].toFixed(1) + " " + g.oogL[1].toFixed(1) +
        " M" + hx + " " + (haakY + 12 * k * 0.9) + " Q" + ((hx + g.oogR[0]) / 2 - 1) + " " + ((haakY + g.oogR[1]) / 2 + sag) + " " + g.oogR[0].toFixed(1) + " " + g.oogR[1].toFixed(1);
    } else haakY = top + 24 * k;
    // touw van de handen van de touwbediener langs de staander, over de ligger, door de katrol naar de haak
    var t = G.touwbed === "in" ? H.L.touwIn : null;
    var handX = t ? t[0] + 16 * t[2] : L.postL, handY = t ? t[1] - 44 * t[2] : L.basis - 50;
    lijn = "M" + handX.toFixed(1) + " " + handY.toFixed(1) + " L" + (L.postL + 4) + " " + (handY - 6).toFixed(1) + " L" + (L.postL + 4) + " " + (L.beam - 2) + " L" + cx + " " + (L.beam - 2) + " M" + (cx + 4.5) + " " + top + " L" + (cx + 0.5) + " " + haakY.toFixed(1);
    $("touwlijn").setAttribute("d", lijn);
    $("touwogen").setAttribute("d", ogen);
    $("haak").setAttribute("transform", "translate(" + cx + " " + haakY.toFixed(1) + ") scale(" + (k * 0.9).toFixed(2) + ")");
    var x0 = Math.min(handX, L.postL) - 4, y0 = L.beam - 6;
    $("touwhit").setAttribute("x", (cx - 14 * k).toFixed(1)); $("touwhit").setAttribute("y", y0); $("touwhit").setAttribute("width", (28 * k).toFixed(1)); $("touwhit").setAttribute("height", (haakY + 16 * k - y0).toFixed(1));
    $("touwsel").setAttribute("x", (cx - 16 * k).toFixed(1)); $("touwsel").setAttribute("y", y0); $("touwsel").setAttribute("width", (32 * k).toFixed(1)); $("touwsel").setAttribute("height", (haakY + 18 * k - y0).toFixed(1));
    void x0;
  }
  function plaatsPersonen() {
    var L = H.L;
    var t = G.touwbed === "in" ? L.touwIn : L.touwUit;
    zet("touwbed", t[0], t[1], t[2]);
    $("touwbed").setAttribute("display", G.touwbed === "weg" ? "none" : "inline");
    var tg = document.querySelector('[data-tag="touw"]');
    if (tg) { tg.setAttribute("display", G.touwbed === "weg" ? "none" : "inline"); tg.setAttribute("transform", "translate(" + Math.max(28, t[0]) + " " + (t[1] - 99 * t[2] - 10).toFixed(1) + ")"); }
    zet("begeleider", L.beg[0], L.beg[1], L.beg[2]);
    zet("helper", L.helper[0], L.helper[1], L.helper[2]);
    // hand van de touwbediener aan het touw
    var a = $("tarmR"); if (a) a.setAttribute("transform", G.touwbed === "in" ? "rotate(-25 11 -70)" : "");
  }

  function bubbelVorm(x, y, tekst) {
    var w = Math.max(34, tekst.length * 5.4 + 14), h = 16, l = x - w / 2, tp = y - h - 7;
    return { d: "M" + l + " " + tp + " h" + w + " a5 5 0 0 1 5 5 v" + (h - 10) + " a5 5 0 0 1 -5 5 h-" + (w / 2 - 5) + " l-5 6 l-1 -6 h-" + (w / 2 - 6) + " a5 5 0 0 1 -5 -5 v-" + (h - 10) + " a5 5 0 0 1 5 -5z", tx: x, ty: tp + 11.5 };
  }

  var API = {
    kiesLayout: function () { return window.innerWidth < 600 ? "smal" : "breed"; },
    bouw: function (container, layout) {
      H.layout = layout; H.L = LAYOUTS[layout];
      container.innerHTML = bouwSvg(H.L);
      H.svg = container.querySelector("svg");
      G.voetY = H.L.voetVloer;
      plaatsPersonen(); tekenG1();
    },
    /* Wereld -> beeld. w: { hangt, haak, spanning, frame, dx, touwbed, accu ("kar"|"robot"|"lader"), remote, helper } */
    zet: function (w) {
      var L = H.L; if (!L) return;
      G.frame = w.frame; G.dx = w.dx || 0; G.hangt = !!w.hangt; G.haak = w.haak; G.spanning = !!w.spanning; G.touwbed = w.touwbed;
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
      if (ms) toonLater(function () { b.setAttribute("opacity", "0"); }, ms);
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
      var a = $("barmR"); if (!a) return;
      a.setAttribute("transform", "rotate(-150 11 -70)");
      toonLater(function () { a.setAttribute("transform", ""); }, 1500);
    },
    duim: function () {
      var a = $("barmR"); if (!a) return;
      a.setAttribute("transform", "rotate(-60 11 -70)");
      toonLater(function () { a.setAttribute("transform", ""); }, 1200);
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
    geo: function () { return g1Geo(); }
  };
  Object.defineProperty(API, "snel", { set: function (b) { H.snel = !!b; }, get: function () { return H.snel; } });
  window.GANTRY = API;
})();
