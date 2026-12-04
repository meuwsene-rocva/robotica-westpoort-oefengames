/* OG-01 v0.4 · Hal-illustratie (inline SVG + lokale WebP-renders, geen netwerk).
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
      bord: [292, 20], ramen: [[132, 14, 64, 56], [206, 14, 64, 56]], lampen: [104, 262] },
    smal: { vb: [0, 0, 300, 290], vloer: 104, zone: [134, 222, 122, 44], go2: [125, 230, 1.3], accu: [262, 258, 1.2], tas: [44, 246, 1.2],
      beg: [262, 198, 1.12], tafel: [86, 150, 1.15], lader: [176, 126, 1.0], persoonVan: -50, persoon: [62, 258, 1.1], helper: [32, 200, 1.05],
      bord: [16, 14], ramen: [[178, 14, 108, 54]], lampen: [84, 220] }
  };

  /* ---------- tekenhulpjes ---------- */
  function tag(x, y, tekst, id) {
    var smal = H.layout === "smal", w = Math.round(tekst.length * (smal ? 6.3 : 5.3) + 12), hh = smal ? 17 : 15;
    return '<g class="tag"' + (id ? ' id="' + id + '"' : "") + ' transform="translate(' + x + " " + y + ')">' +
      '<rect x="' + (-w / 2) + '" y="' + (-hh / 2 - 0.5) + '" width="' + w + '" height="' + hh + '" rx="' + (hh / 2) + '" fill="#fff" fill-opacity=".94" stroke="#36404D" stroke-width=".8"/>' +
      '<text x="0" y="' + (smal ? 3.5 : 3) + '" text-anchor="middle" class="taglabel">' + tekst + "</text></g>";
  }
  function schaduw(rx, ry) { return '<ellipse cx="0" cy="0" rx="' + rx + '" ry="' + ry + '" fill="url(#gSchaduw)"/>'; }

  function persoon(o) {
    // oorsprong = tussen de voeten. Hoogte ≈ 84.
    var s = "";
    s += schaduw(20, 5);
    s += '<path d="M-9 -38 L-10 -4 L-3 -4 L-1 -30 L1 -30 L3 -4 L10 -4 L9 -38 Z" fill="' + o.broek + '"/>';
    s += '<rect x="-12" y="-6" width="10" height="6" rx="3" fill="#1B2230"/><rect x="2" y="-6" width="10" height="6" rx="3" fill="#1B2230"/>';
    s += '<path d="M-13 -66 Q-14 -74 -6 -75 L6 -75 Q14 -74 13 -66 L11 -36 L-11 -36 Z" fill="' + o.shirt + '"/>';
    if (o.hesje) {
      s += '<path d="M-12 -66 Q-13 -73 -6 -74 L-2 -74 L-3 -36 L-11 -36 Z M12 -66 Q13 -73 6 -74 L2 -74 L3 -36 L11 -36 Z" fill="url(#gHesje)"/>';
      s += '<rect x="-12" y="-52" width="24" height="3" fill="#E9EEF3"/><rect x="-11.5" y="-45" width="23" height="3" fill="#E9EEF3"/>';
    }
    if (o.capuchon) s += '<path d="M-8 -74 Q0 -66 8 -74" stroke="' + o.capuchon + '" stroke-width="3" fill="none"/>';
    // arm links (achter), arm rechts (gebaren)
    s += '<g id="' + (o.id || "") + 'armL"><path d="M-11 -70 Q-17 -56 -16 -44" stroke="' + o.shirt + '" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<circle cx="-16" cy="-42" r="3.2" fill="' + o.huid + '"/>' + (o.remote ? '<rect x="-22" y="-44" width="11" height="7" rx="2" fill="#2B2F36"/><circle cx="-19" cy="-41" r="1.3" fill="#8C96A3"/><circle cx="-14" cy="-41" r="1.3" fill="#8C96A3"/>' : "") + "</g>";
    s += '<g id="' + (o.id || "") + 'armR"><path d="M11 -70 Q17 -56 16 -44" stroke="' + o.shirt + '" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<circle cx="16" cy="-42" r="3.4" fill="' + o.huid + '"/></g>';
    s += '<rect x="-3" y="-80" width="6" height="6" fill="' + o.huid + '"/>';
    s += '<circle cx="0" cy="-87" r="9" fill="' + o.huid + '"/>';
    s += '<path d="' + (o.haar === "kort" ? "M-9 -88 Q-10 -98 0 -98 Q10 -98 9 -88 Q6 -93 0 -93 Q-6 -93 -9 -88Z" : "M-9.5 -86 Q-11 -99 0 -99 Q11 -99 9.5 -86 L9 -80 Q7 -90 0 -92 Q-7 -90 -9 -80Z") + '" fill="' + o.haarkleur + '"/>';
    s += '<circle cx="3" cy="-87" r="1.1" fill="#1B2230"/><circle cx="7" cy="-87" r="1.1" fill="#1B2230"/>';
    return s;
  }

  /* Go2-frames: gerenderd met één vaste orthografische camera (3/4-aanzicht, kop naar rechts).
     Eenheden: 10 renderpixels = 1 eenheid; (0,0) = vloerpunt onder het midden van de romp. */
  var BEELD = { x: -68.0, y: -67.9, w: 138.0, h: 78.7 };
  var FRAMES = ["liggen", "t12", "t25", "t37", "opstaan", "t62", "t75", "t87", "staan", "scheef"];
  var ANKER = { // kop-LED en rompmidden per frame (geprojecteerd uit het model)
    liggen: { led: [48.0, -15.7], base: [1.4, -18.8] },
    t12: { led: [48.0, -20.7], base: [1.4, -23.8] },
    t25: { led: [48.0, -25.5], base: [1.4, -28.7] },
    t37: { led: [48.0, -30.2], base: [1.4, -33.4] },
    opstaan: { led: [48.0, -34.6], base: [1.4, -37.8] },
    t62: { led: [48.0, -38.9], base: [1.4, -42.0] },
    t75: { led: [48.0, -42.8], base: [1.4, -46.0] },
    t87: { led: [48.0, -46.4], base: [1.4, -49.6] },
    staan: { led: [48.0, -49.8], base: [1.4, -52.9] },
    scheef: { led: [47.9, -16.4], base: [1.4, -23.0] }
  };

  function go2Svg() {
    var s = '<g id="go2schaduw"><ellipse cx="2" cy="1" rx="64" ry="9" fill="url(#gSchaduw)"/><ellipse cx="4" cy="0" rx="40" ry="4.5" fill="url(#gSchaduw)" opacity=".8"/></g>';
    s += '<g id="go2lijf">';
    // klikvlak (onzichtbaar) zodat de hele robot aanklikbaar is
    s += '<path class="go2hit" d="M-66 6 L-66 -40 L-30 -66 L60 -66 L70 -30 L70 8 Z" fill="#fff" fill-opacity="0"/>';
    FRAMES.forEach(function (f) {
      s += '<image id="go2f-' + f + '" class="go2frame" href="img/go2_' + f + '.webp" x="' + BEELD.x + '" y="' + BEELD.y + '" width="' + BEELD.w + '" height="' + BEELD.h + '" preserveAspectRatio="none" opacity="0"/>';
    });
    s += '<g id="ledgroep"><circle id="ledglow" cx="0" cy="0" r="6" opacity="0"/><circle id="led" class="uit" cx="0" cy="0" r="2.3" stroke="#11161C" stroke-width=".6"/></g>';
    s += '<g id="accuinslot" opacity="0"></g>'; // accuvak-positie niet in beeld (niet bevestigd); klik + label tonen «accu erin»
    s += "</g>";
    s += '<g id="klik" opacity="0"><rect x="-22" y="-16" width="44" height="16" rx="8" fill="#fff" stroke="#36404D" stroke-width=".8"/><text x="0" y="-4.5" text-anchor="middle" class="bubbeltekst">klik!</text></g>';
    return s;
  }

  function accuSvg() {
    // Go2-accu (eigen tekening naar de schets van de Engineer): grijs blok, twee handvatten bovenop,
    // vier niveau-LED's (#accubalk), aan/uit-toets op de voorkant. Liggend getekend.
    return '<ellipse cx="1" cy="1" rx="25" ry="4" fill="url(#gSchaduw)"/>' +
      '<g id="accuvorm">' +
      '<path d="M-21 -13 L13 -13 L20 -19 L-14 -19 Z" fill="#E4E6E9" stroke="#4A4D52" stroke-width=".7" stroke-linejoin="round"/>' +
      '<path d="M13 -13 L20 -19 L20 -5 L13 1 Z" fill="#B9BDC2" stroke="#4A4D52" stroke-width=".7" stroke-linejoin="round"/>' +
      '<rect x="-21" y="-13" width="34" height="14" rx="1.2" fill="#D5D8DC" stroke="#4A4D52" stroke-width=".7"/>' +
      '<path d="M-16.5 -15 L-10.5 -15 L-9 -17 L-15 -17 Z M5.5 -15 L11.5 -15 L13 -17 L7 -17 Z" fill="#8E949B" stroke="#4A4D52" stroke-width=".4"/>' +
      '<g stroke="#7E848B" stroke-width=".6"><path d="M15 -6 L18.5 -9 M15 -3.5 L18.5 -6.5 M15 -8.5 L18.5 -11.5"/></g>' +
      '<rect x="-17" y="-10" width="20" height="7" rx="1.4" fill="#2B3038"/>' +
      '<g id="accubalk"></g>' +
      '<ellipse cx="8" cy="-6.5" rx="2.6" ry="2" fill="#C9CDD2" stroke="#4A4D52" stroke-width=".5"/>' +
      '</g>' +
      '<g id="accugetal" opacity="0"><rect x="-17" y="-38" width="34" height="15" rx="7.5" fill="#fff" stroke="#36404D" stroke-width=".8"/><text id="accutekst" x="0" y="-27" text-anchor="middle" class="taglabel"></text></g>';
  }
  function tafelSvg() {
    return schaduw(34, 5) +
      '<rect x="-28" y="-38" width="4" height="38" fill="#36404D"/><rect x="24" y="-38" width="4" height="38" fill="#36404D"/>' +
      '<path d="M-34 -40 L34 -40 L30 -46 L-30 -46 Z" fill="#E3E8EE"/><rect x="-34" y="-40" width="68" height="4" fill="#A9B4C0"/>';
  }
  function remoteSvg() {
    // Afstandsbediening (eigen tekening naar de schets van de Engineer): twee grepen, middenplaat
    // met telefoonhouder, twee sticks, schouderknoppen en signaallampjes. Bewust zonder knopnamen.
    return '<path d="M-18 -12 Q-22 -12 -22 -6 L-22 2 Q-22 7 -16 7 Q-12 7 -10 2 L10 2 Q12 7 16 7 Q22 7 22 2 L22 -6 Q22 -12 18 -12 Z" fill="#2A2C30" stroke="#111" stroke-width=".6"/>' +
      '<rect x="-18.5" y="-14" width="6" height="2.6" rx="1.2" fill="#1A1C1E"/><rect x="12.5" y="-14" width="6" height="2.6" rx="1.2" fill="#1A1C1E"/>' +
      '<rect x="-10.5" y="-10.5" width="21" height="10" rx="1" fill="#32363B" stroke="#111" stroke-width=".4"/><rect x="-8.5" y="-9" width="17" height="7" rx=".6" fill="#3D4248"/>' +
      '<circle cx="-16" cy="-7" r="3" fill="#1A1C1E" stroke="#555" stroke-width=".4"/><circle cx="-16" cy="-7" r="1.1" fill="#888"/>' +
      '<circle cx="16" cy="-7" r="3" fill="#1A1C1E" stroke="#555" stroke-width=".4"/><circle cx="16" cy="-7" r="1.1" fill="#888"/>' +
      '<g fill="#1A1C1E" stroke="#666" stroke-width=".3"><rect x="-17.6" y="-1.6" width="1.6" height="1.6"/><rect x="-15.6" y="-1.6" width="1.6" height="1.6"/><circle cx="15" cy="-0.8" r=".9"/><circle cx="17.4" cy="-0.8" r=".9"/></g>' +
      '<circle id="rled" cx="-6" cy="-0.5" r="1.3" fill="#8A96A3"/><circle id="rled2" cx="-2.6" cy="-0.5" r="1.3" fill="#8A96A3"/>';
  }
  function telefoonSvg() {
    return '<rect x="-6" y="-14" width="12" height="20" rx="2.5" fill="#1C2026"/><rect x="-4.6" y="-12" width="9.2" height="15" rx="1" fill="#DDE5EE"/>' +
      '<rect x="-3" y="-9" width="6" height="6" rx="1.6" fill="#E4002B"/><circle cx="0" cy="-6" r="1.3" fill="#fff"/>';
  }
  function laderSvg() {
    return schaduw(16, 3) + '<rect x="-14" y="-16" width="28" height="16" rx="3" fill="#36404D"/><rect x="-10" y="-12" width="12" height="6" rx="1" fill="#1C2026"/>' +
      '<circle cx="8" cy="-9" r="2" fill="#1A9C3E"/><path d="M14 -6 Q26 -2 22 4" stroke="#1C2026" stroke-width="1.6" fill="none"/>';
  }
  function tasSvg() {
    return schaduw(14, 3) + '<path d="M-11 0 L-12 -16 Q-12 -22 -6 -22 L6 -22 Q12 -22 12 -16 L11 0 Z" fill="#2F6F8F"/>' +
      '<rect x="-7" y="-11" width="14" height="8" rx="2" fill="#24586F"/><path d="M-5 -22 Q0 -30 5 -22" stroke="#24586F" stroke-width="2.4" fill="none"/>' +
      '<rect id="tasring" x="-17" y="-34" width="34" height="38" rx="6" fill="none"/>';
  }

  function achtergrond(L) {
    var v = L.vloer, s = "", W = L.vb[2];
    s += '<rect x="-800" y="-800" width="2000" height="' + (800 + v) + '" fill="#E7ECF1"/>';
    s += '<rect x="-800" y="-800" width="2000" height="' + (800 + v) + '" fill="url(#gMuur)"/>';
    L.ramen.forEach(function (r) {
      s += '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="3" fill="#36404D"/>' +
        '<rect x="' + (r[0] + 3) + '" y="' + (r[1] + 3) + '" width="' + (r[2] - 6) + '" height="' + (r[3] - 6) + '" fill="url(#gRaam)"/>' +
        '<rect x="' + (r[0] + r[2] / 2 - 1.5) + '" y="' + r[1] + '" width="3" height="' + r[3] + '" fill="#36404D"/>' +
        '<path d="M' + (r[0] + 10) + " " + (r[1] + r[3] - 6) + " l14 -" + (r[3] - 14) + " h6 l-14 " + (r[3] - 14) + 'z" fill="#fff" opacity=".35"/>';
    });
    var b = L.bord;
    s += '<g transform="translate(' + b[0] + " " + b[1] + ')"><rect width="96" height="34" rx="4" fill="#1F2A3A"/>' +
      '<g transform="translate(7 7) scale(.085)" fill="#E4002B"><path d="M0 0H149L202 53V102L133 140V54H0Z"/><path d="M0 78H60V220H0Z"/><path d="M70 80L212 220H128L70 162Z"/></g>' +
      '<text x="31" y="15" class="bordtekst">ROBOTICA</text><text x="31" y="26" class="bordtekst">WESTPOORT</text></g>';
    s += '<rect x="-800" y="' + (v - 24) + '" width="2000" height="5" fill="#E4002B"/>';
    // vloer met perspectief
    s += '<rect x="-800" y="' + v + '" width="2000" height="1200" fill="url(#gVloer)"/>';
    var vp = W / 2, lijnen = "";
    for (var x = -600; x <= W + 600; x += 44) {
      var xb = x, yb = v + 400, xt = vp + (xb - vp) * 0.18;
      lijnen += '<line x1="' + xt.toFixed(1) + '" y1="' + v + '" x2="' + xb + '" y2="' + yb + '"/>';
    }
    var y = v, stap = 8;
    while (y < v + 400) { y += stap; stap *= 1.28; lijnen += '<line x1="-800" y1="' + y.toFixed(1) + '" x2="1200" y2="' + y.toFixed(1) + '"/>'; }
    s += '<g stroke="#fff" stroke-opacity=".28" stroke-width=".8">' + lijnen + "</g>";
    s += '<rect x="-800" y="' + (v - 4) + '" width="2000" height="6" fill="#36404D"/>';
    s += '<rect x="-800" y="' + (v + 2) + '" width="2000" height="14" fill="url(#gPlint)"/>';
    // lichtvlekken van de lampen
    L.lampen.forEach(function (lx) {
      s += '<ellipse cx="' + lx + '" cy="' + (v + 46) + '" rx="90" ry="26" fill="url(#gLicht)"/>';
      s += '<line x1="' + lx + '" y1="-800" x2="' + lx + '" y2="2" stroke="#8C96A3" stroke-width="1"/><path d="M' + (lx - 12) + " 8 L" + (lx + 12) + " 8 L" + (lx + 7) + " 2 L" + (lx - 7) + ' 2Z" fill="#36404D"/>' +
        '<ellipse cx="' + lx + '" cy="9" rx="10" ry="2" fill="#FFF6D8"/>';
    });
    return s;
  }

  function zoneSvg(L) {
    var z = L.zone;
    return '<g class="obj" data-obj="zone" id="zoneobj"><ellipse class="sel" cx="' + z[0] + '" cy="' + z[1] + '" rx="' + (z[2] + 6) + '" ry="' + (z[3] + 5) + '"/>' +
      '<ellipse id="zonevlak" cx="' + z[0] + '" cy="' + z[1] + '" rx="' + z[2] + '" ry="' + z[3] + '" fill="#E4002B" fill-opacity=".10"/>' +
      '<ellipse cx="' + z[0] + '" cy="' + z[1] + '" rx="' + z[2] + '" ry="' + z[3] + '" fill="none" stroke="#E4002B" stroke-width="3" stroke-dasharray="10 6"/>' +
      '<ellipse cx="' + z[0] + '" cy="' + z[1] + '" rx="' + (z[2] - 6) + '" ry="' + (z[3] - 3) + '" fill="none" stroke="#E4002B" stroke-opacity=".45" stroke-width="1"/>' +
      '<g transform="translate(' + (z[0] - z[2] + 16) + " " + (z[1] + 4) + ') scale(1 .45)"><path d="M0 0 H40" stroke="#B00021" stroke-width="2"/><path d="M0 -5 V5 M40 -5 V5" stroke="#B00021" stroke-width="2"/></g>' +
      '<text x="' + (z[0] - z[2] + 36) + '" y="' + (z[1] + 14) + '" text-anchor="middle" class="vloertekst">2 m</text>' +
      tag(z[0] - z[2] * 0.6, z[1] + z[3] * 0.8 + 6, "Rode zone") + "</g>";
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
      '<linearGradient id="gMuur" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#EEF2F6" stop-opacity="0"/><stop offset="1" stop-color="#C9D2DC"/></linearGradient>' +
      '<linearGradient id="gVloer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9C3CE"/><stop offset=".25" stop-color="#CCD4DD"/><stop offset="1" stop-color="#D8DEE5"/></linearGradient>' +
      '<linearGradient id="gPlint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2A3A" stop-opacity=".28"/><stop offset="1" stop-color="#1F2A3A" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="gRaam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9E8F5"/><stop offset="1" stop-color="#A9C3DA"/></linearGradient>' +
      '<radialGradient id="gLicht"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gSchaduw"><stop offset="0" stop-color="#1B2230" stop-opacity=".38"/><stop offset="1" stop-color="#1B2230" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gLijf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B7482"/><stop offset=".5" stop-color="#454D59"/><stop offset="1" stop-color="#2B3038"/></linearGradient>' +
      '<linearGradient id="gHesje" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD84A"/><stop offset="1" stop-color="#F2B705"/></linearGradient>' +
      "</defs>";
    s += achtergrond(L);
    s += obj("lader", L.lader, laderSvg(), [-18, -20, 36, 24], null).replace('class="obj" data-obj="lader"', 'class="decor"');
    s += zoneSvg(L);
    s += '<g id="tas" display="none" transform="translate(' + L.tas[0] + " " + L.tas[1] + ") scale(" + L.tas[2] + ')">' + tasSvg() + "</g>";
    var t = L.tafel;
    s += '<g transform="translate(' + t[0] + " " + t[1] + ") scale(" + t[2] + ')">' + tafelSvg() + "</g>";
    s += obj("remote", [t[0] - 13 * t[2], t[1] - 45 * t[2], t[2]], remoteSvg() + '<g id="piep" opacity="0"><path d="M18 -14 q5 4 0 8 M23 -17 q8 7 0 14" stroke="#36404D" stroke-width="1.4" fill="none"/>' +
      '<rect x="-30" y="-36" width="60" height="14" rx="7" fill="#fff" stroke="#36404D" stroke-width=".8"/><text x="0" y="-26" text-anchor="middle" class="taglabel">piep piep piep</text></g>',
      [-20, -16, 40, 26], [0, -22, "Afstandsbediening"]);
    s += obj("app", [t[0] + 18 * t[2], t[1] - 46 * t[2], t[2]], telefoonSvg(), [-10, -18, 20, 28], [27, -4, "Go App"]);
    s += obj("accu", L.accu, accuSvg(), [-26, -22, 50, 28], [0, 14, "Accu"]);
    var g = L.go2;
    s += '<g class="obj" data-obj="go2" id="go2" transform="translate(' + g[0] + " " + g[1] + ") scale(" + g[2] + ')"><rect class="sel" x="-70" y="-70" width="142" height="84" rx="10"/><g id="go2anim">' + go2Svg() + "</g>" + tag(0, 16, "Go2") + "</g>";
    s += '<g id="persoon" display="none" transform="translate(' + L.persoonVan + " " + L.persoon[1] + ") scale(" + L.persoon[2] + ')">' +
      persoon({ id: "p", shirt: "#5B6C7D", broek: "#2E3A4A", huid: "#9C6B43", haar: "kort", haarkleur: "#1B2230" }) + "</g>";
    s += '<g class="obj" data-obj="helper" id="helper" display="none" transform="translate(' + L.helper[0] + " " + L.helper[1] + ") scale(" + L.helper[2] + ')">' +
      '<rect class="sel" x="-24" y="-104" width="48" height="110" rx="8"/>' +
      persoon({ id: "h", shirt: "#2F6F8F", capuchon: "#24586F", broek: "#36404D", huid: "#E0B08A", haar: "lang", haarkleur: "#6B4423" }) +
      '<g id="helperbubbel" transform="translate(40 0)"><path d="M-28 -104 l6 8 l4 -8z" fill="#fff" stroke="#36404D" stroke-width=".8"/><rect x="-56" y="-124" width="112" height="20" rx="10" fill="#fff" stroke="#36404D" stroke-width=".8"/>' +
      '<text x="0" y="-110" text-anchor="middle" class="bubbeltekst">Zal ik hem optillen?</text></g>' + tag(H.layout === "smal" ? 22 : 12, 14, "Medestudent") + "</g>";
    var bg = L.beg;
    s += '<g class="obj" data-obj="begeleider" id="beg" transform="translate(' + bg[0] + " " + bg[1] + ") scale(" + bg[2] + ')"><rect class="sel" x="-26" y="-104" width="52" height="112" rx="8"/>' +
      persoon({ id: "b", shirt: "#1F2A3A", broek: "#2E3A4A", huid: "#B9825A", haar: "kort", haarkleur: "#2B2018", hesje: true, remote: true }) +
      tag(0, 14, "Begeleider") + "</g>";
    s += '<g id="bubbel" opacity="0" transform="translate(' + bg[0] + " " + (bg[1] - 112 * bg[2]) + ')"><rect id="bubbelvorm" x="-40" y="-22" width="80" height="22" rx="11" fill="#fff" stroke="#36404D" stroke-width="1.2"/>' +
      '<path d="M6 -0.6 l4 7 l5 -7z" fill="#fff" stroke="#36404D" stroke-width="1.2"/><rect x="5" y="-2" width="11" height="3" fill="#fff"/>' +
      '<text id="bubbeltekst" x="0" y="-7" text-anchor="middle" class="bubbeltekst"></text></g>';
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
    var led = lerp2(ANKER[onder].led, ANKER[boven].led, k), base = lerp2(ANKER[onder].base, ANKER[boven].base, k);
    if (st.s > 0) {
      if (st.s > 0.999) { FRAMES.forEach(function (f) { op[f] = 0; }); op.scheef = 1; }
      else op.scheef = st.s;
      led = lerp2(led, ANKER.scheef.led, st.s); base = lerp2(base, ANKER.scheef.base, st.s);
    }
    FRAMES.forEach(function (f) { var n = document.getElementById("go2f-" + f); if (n) n.setAttribute("opacity", op[f].toFixed(3)); });
    var lg = document.getElementById("ledgroep");
    if (lg) lg.setAttribute("transform", "translate(" + led[0].toFixed(1) + " " + led[1].toFixed(1) + ")");
    var sch = document.getElementById("go2schaduw");
    if (sch) sch.setAttribute("transform", "scale(" + (1 - st.p * 0.015).toFixed(3) + " 1)");
    H.huidig = { h: hVan(st), p: st.p, s: st.s, base: base };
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

  function arm(wie, kant, hoek, ms) {
    var n = document.getElementById(wie + "arm" + kant); if (!n) return;
    var oud = parseFloat(n.getAttribute("data-hoek") || "0");
    var sx = kant === "R" ? 11 : -11;
    tween(ms || 300, function (k) { var a = oud + (hoek - oud) * k; n.setAttribute("transform", "rotate(" + a.toFixed(1) + " " + sx + " -70)"); });
    n.setAttribute("data-hoek", String(hoek));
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
      var bp = (H.huidig && H.huidig.base) || ANKER.liggen.base, doelX = g[0] + bp[0] * g[2], doelY = g[1] + (bp[1] + 6) * g[2];
      var n2 = document.getElementById("obj-accu-svg");
      if (!n2) return;
      if (w.accuIn) {
        if (animeer && !H.snel && !reduced) {
          H.accuBezig = true;
          tween(800, function (k) {
            var x = a[0] + (doelX - a[0]) * k, y = a[1] + (doelY - a[1]) * k - Math.sin(Math.PI * k) * 30 * g[2];
            n2.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + (a[2] + (g[2] * 0.9 - a[2]) * k).toFixed(2) + ")");
          }, function () { H.accuBezig = false; slot.setAttribute("opacity", "1"); API.klik(); API.accuLabel(true); });
        } else { slot.setAttribute("opacity", "1"); API.accuLabel(true); }
      } else { n2.setAttribute("transform", "translate(" + a[0] + " " + a[1] + ") scale(" + a[2] + ")"); if (slot) slot.setAttribute("opacity", "0"); API.accuLabel(false); }
    },
    accuBalk: function (w) {
      var balk = document.getElementById("accubalk");
      if (balk) {
        var segs = "", n = w.accuGezien ? Math.max(1, Math.round(w.accuNiveau / 25)) : 0;
        for (var i = 0; i < 4; i++) segs += '<rect x="' + (-14 + i * 5.3) + '" y="-10" width="4.4" height="6" rx=".8" fill="' + (i < n ? (w.accuNiveau < 20 ? "#E4002B" : "#1A9C3E") : "#2B3038") + '"/>';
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
        n.setAttribute("transform", "translate(" + (g[0] + 80 * g[2]).toFixed(1) + " " + (g[1] + 2 * g[2]).toFixed(1) + ") scale(" + L.accu[2] + ")");
        n.classList.add("ingezet");
      } else n.classList.remove("ingezet");
    },
    klik: function () {
      var k = document.getElementById("klik"); if (!k) return;
      var kb = (H.huidig && H.huidig.base) || ANKER.liggen.base; k.setAttribute("transform", "translate(" + kb[0].toFixed(1) + " " + (kb[1] - 18).toFixed(1) + ")");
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
      if (animeer) tween(1300, function (k) { zet("persoon", L.persoonVan + (L.persoon[0] - L.persoonVan) * k, L.persoon[1] - Math.abs(Math.sin(k * Math.PI * 4)) * 2, L.persoon[2]); });
      else zet("persoon", L.persoon[0], L.persoon[1], L.persoon[2]);
    },
    helper: function (zicht, animeer) {
      var L = H.L, p = document.getElementById("helper"); if (!p) return;
      p.setAttribute("display", zicht ? "inline" : "none");
      if (!zicht) return;
      var van = L.helper[0] - 70;
      if (animeer) tween(1000, function (k) { zet("helper", van + (L.helper[0] - van) * k, L.helper[1] - Math.abs(Math.sin(k * Math.PI * 3)) * 2, L.helper[2]); });
      else zet("helper", L.helper[0], L.helper[1], L.helper[2]);
      if (animeer) { arm("h", "R", -100, 300); later(function () { arm("h", "R", 0, 300); }, 900); }
    },
    gekozen: function (id) {
      var objs = H.svg ? H.svg.querySelectorAll(".obj") : [];
      for (var i = 0; i < objs.length; i++) objs[i].classList.toggle("gekozen", objs[i].getAttribute("data-obj") === id);
    },
    stopAlles: function () { H.accuBezig = false; timers.forEach(clearTimeout); timers = []; stopLopen(); if (H.anim) cancelAnimationFrame(H.anim); H.anim = null; },
    poseNaam: function () { return H.poseNaam; },
    huidig: function () { return H.huidig; }
  };
  window.HAL = API;
})();
