/* OG-01 v0.3 · Hal-illustratie (inline SVG, geen afbeeldingen, geen netwerk).
   Twee indelingen: «breed» (≥ 600 px) en «smal» (telefoon, ingezoomd en hoger), zodat de hal op 320–360 px groter is.
   Go2 EDU in zijaanzicht met gewrichten (dij + onderbeen, knie naar achteren), houdingen via inverse kinematica.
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
    smal: { vb: [0, 0, 300, 290], vloer: 104, zone: [134, 222, 122, 44], go2: [130, 230, 1.3], accu: [262, 258, 1.2], tas: [44, 246, 1.2],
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

  function go2Svg() {
    // body-groep wordt per frame verplaatst; poten worden per frame berekend.
    var s = '<g id="go2schaduw">' + schaduw(58, 7) + "</g>";
    s += '<g id="potenAchter"></g>';
    s += '<g id="go2lijf">' +
      '<path d="M-52 -14 Q-54 -24 -44 -25 L36 -25 Q44 -25 46 -18 L48 2 Q48 6 42 6 L-46 6 Q-52 6 -52 0 Z" fill="url(#gLijf)"/>' +
      '<path d="M-44 -25 L36 -25 Q42 -25 44 -20 L-50 -20 Q-50 -25 -44 -25Z" fill="#8C96A3" opacity=".55"/>' +
      '<path d="M-40 -25 Q-30 -31 -10 -31 L20 -31 Q32 -31 38 -25 Z" fill="#5A6372"/>' +
      '<g stroke="#1C2026" stroke-width="1.4" opacity=".7"><path d="M-44 -3 h10 M-44 0 h10 M28 -3 h8 M28 0 h8"/></g>' +
      '<rect x="-16" y="-23" width="34" height="9" rx="2.5" fill="#1C2026"/>' +
      '<g id="accuinslot" opacity="0"><rect x="-15" y="-22.5" width="32" height="8" rx="2" fill="#3A414C"/><rect x="-13" y="-21" width="10" height="5" rx="1" fill="#E4002B"/><rect x="11" y="-21" width="4" height="5" rx="1" fill="#8C96A3"/></g>' +
      '<path d="M-48 -6 L40 -6" stroke="#E4002B" stroke-width="1.6" opacity=".9"/>' +
      '<path d="M38 -27 Q56 -28 62 -17 Q66 -7 62 1 Q60 5 54 5 L40 5 Z" fill="#2E343D"/>' +
      '<path d="M49 -22 Q58 -21 61.5 -13 L62 -7 L49 -7 Z" fill="#11161C"/><path d="M51 -20 Q56 -19 58 -15" stroke="#5A6372" stroke-width="1.2" fill="none"/>' +
      '<circle id="ledglow" cx="56" cy="-12" r="7" opacity="0"/><circle id="led" class="uit" cx="56" cy="-12" r="3"/>' +
      '<circle cx="54" cy="6" r="5.5" fill="#1C2026"/><circle cx="54" cy="5" r="2" fill="#3A414C"/>' +
      "</g>";
    s += '<g id="potenVoor"></g>';
    s += '<g id="klik" opacity="0"><rect x="-22" y="-60" width="44" height="16" rx="8" fill="#fff" stroke="#36404D" stroke-width=".8"/><text x="0" y="-48.5" text-anchor="middle" class="bubbeltekst">klik!</text></g>';
    return s;
  }

  function accuSvg() {
    return schaduw(22, 4) +
      '<g id="accuvorm"><path d="M-19 -14 L15 -14 L20 -18 L-14 -18 Z" fill="#5A6372"/><path d="M15 -14 L20 -18 L20 -3 L15 0 Z" fill="#1C2026"/>' +
      '<rect x="-19" y="-14" width="34" height="14" rx="2" fill="#2B2F36"/><rect x="-15" y="-11" width="22" height="8" rx="1.5" fill="#11161C"/>' +
      '<g id="accubalk"></g><rect x="9" y="-10" width="3" height="6" rx="1" fill="#8C96A3"/></g>' +
      '<g id="accugetal" opacity="0"><rect x="-17" y="-36" width="34" height="15" rx="7.5" fill="#fff" stroke="#36404D" stroke-width=".8"/><text id="accutekst" x="0" y="-25" text-anchor="middle" class="taglabel"></text></g>';
  }
  function tafelSvg() {
    return schaduw(34, 5) +
      '<rect x="-28" y="-38" width="4" height="38" fill="#36404D"/><rect x="24" y="-38" width="4" height="38" fill="#36404D"/>' +
      '<path d="M-34 -40 L34 -40 L30 -46 L-30 -46 Z" fill="#E3E8EE"/><rect x="-34" y="-40" width="68" height="4" fill="#A9B4C0"/>';
  }
  function remoteSvg() {
    return '<path d="M-15 -4 Q-18 6 -11 6 L-6 1 L6 1 L11 6 Q18 6 15 -4 L12 -12 L-12 -12 Z" fill="#2B2F36"/>' +
      '<circle cx="-7" cy="-6" r="2.8" fill="#5A6372"/><circle cx="-7" cy="-6" r="1.3" fill="#1C2026"/><circle cx="7" cy="-6" r="2.8" fill="#5A6372"/><circle cx="7" cy="-6" r="1.3" fill="#1C2026"/>' +
      '<circle id="rled" cx="0" cy="-9" r="1.6" fill="#8A96A3"/><circle id="rled2" cx="0" cy="-5" r="1.6" fill="#8A96A3"/>';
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
    s += '<g class="obj" data-obj="go2" id="go2" transform="translate(' + g[0] + " " + g[1] + ") scale(" + g[2] + ')"><rect class="sel" x="-70" y="-78" width="142" height="88" rx="10"/><g id="go2anim">' + go2Svg() + "</g>" + tag(0, 16, "Go2") + "</g>";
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
    tekenPoten(H.huidig || POSES.plat);
  }

  /* ---------- Go2-houdingen (inverse kinematica) ---------- */
  var POSES = {
    plat: { h: 13, tilt: 0, spread: 0, voor: -4 },
    staat: { h: 44, tilt: 0, spread: 0, voor: 2 },
    loopt: { h: 44, tilt: 0, spread: 0, voor: 2 },
    scheef: { h: 18, tilt: -10, spread: 26, voor: 0 },
    gedempt: { h: 11, tilt: 0, spread: 3, voor: -3 }
  };
  var HEUP = [-36, 30], L1 = 25, L2 = 25;
  function been(hx, hy, fx, fy) {
    var dx = fx - hx, dy = fy - hy, d = Math.sqrt(dx * dx + dy * dy);
    d = Math.min(d, L1 + L2 - 0.5);
    var a0 = Math.atan2(dy, dx), a1 = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    var ka = a0 + a1, kx = hx + L1 * Math.cos(ka), ky = hy + L1 * Math.sin(ka);
    var ex = kx + (fx - kx) * 0, ey = 0;
    var ca = Math.atan2(fy - ky, fx - kx), vx = kx + L2 * Math.cos(ca), vy = ky + L2 * Math.sin(ca);
    return '<path d="M' + hx.toFixed(1) + " " + hy.toFixed(1) + " L" + kx.toFixed(1) + " " + ky.toFixed(1) + '" class="dij"/>' +
      '<path d="M' + kx.toFixed(1) + " " + ky.toFixed(1) + " L" + vx.toFixed(1) + " " + vy.toFixed(1) + '" class="kuit"/>' +
      '<circle cx="' + kx.toFixed(1) + '" cy="' + ky.toFixed(1) + '" r="4.6" class="knie"/>' +
      '<circle cx="' + vx.toFixed(1) + '" cy="' + (vy - 2).toFixed(1) + '" r="3.6" class="voet"/>' +
      '<circle cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="6.5" class="heup"/><circle cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="2.6" class="heupas"/>';
  }
  function tekenPoten(p, loopFase) {
    if (!H.svg) return;
    var lijf = document.getElementById("go2lijf"), voor = document.getElementById("potenVoor"), achter = document.getElementById("potenAchter");
    if (!lijf) return;
    var t = p.tilt * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t);
    lijf.setAttribute("transform", "translate(0 " + (-p.h).toFixed(1) + ") rotate(" + p.tilt.toFixed(2) + ")");
    var sv = "", sa = "";
    HEUP.forEach(function (hx0, i) {
      var hx = hx0 * cos, hy = -p.h + hx0 * sin;
      var richting = i === 0 ? -1 : 1;
      var lf = loopFase == null ? 0 : Math.sin(loopFase + i * Math.PI) * 6;
      var fx = hx + richting * p.spread + (p.voor || 0) + lf, fy = 0 - (loopFase == null ? 0 : Math.max(0, Math.sin(loopFase + i * Math.PI)) * 3);
      sa += been(hx + 4, hy - 1, fx + 4 - lf * 2, fy);
      sv += been(hx, hy, fx, fy);
    });
    achter.innerHTML = '<g class="ver">' + sa + "</g>";
    voor.innerHTML = sv;
    var sch = document.querySelector("#go2schaduw ellipse");
    if (sch) sch.setAttribute("rx", String(Math.round(58 - p.h * 0.2)));
    H.huidig = p;
  }
  function mix(a, b, k) { return { h: a.h + (b.h - a.h) * k, tilt: a.tilt + (b.tilt - a.tilt) * k, spread: a.spread + (b.spread - a.spread) * k, voor: (a.voor || 0) + ((b.voor || 0) - (a.voor || 0)) * k }; }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  var lopen = null;
  function stopLopen() { if (lopen) { cancelAnimationFrame(lopen); lopen = null; } }
  function startLopen() {
    stopLopen();
    if (reduced || H.snel) { tekenPoten(POSES.staat); return; }
    var t0 = performance.now();
    var f = function (t) { tekenPoten(POSES.loopt, (t - t0) / 160); lopen = requestAnimationFrame(f); };
    lopen = requestAnimationFrame(f);
  }
  function naarPose(naam, ms, opstaan) {
    stopLopen();
    if (H.anim) cancelAnimationFrame(H.anim);
    var doel = POSES[naam], van = H.huidig || POSES.plat, d = dur(ms || 0);
    H.poseNaam = naam;
    if (!d) { tekenPoten(doel); if (naam === "loopt") startLopen(); return; }
    var t0 = performance.now();
    var f = function (t) {
      var k = Math.min(1, (t - t0) / d), e = ease(k), p = mix(van, doel, e);
      if (opstaan) p.tilt += Math.sin(Math.PI * k) * -6; // eerst de voorkant omhoog
      tekenPoten(p);
      if (k < 1) H.anim = requestAnimationFrame(f); else { H.anim = null; if (naam === "loopt") startLopen(); }
    };
    H.anim = requestAnimationFrame(f);
  }
  function wiebel() {
    if (dur(900) === 0) return;
    if (H.anim) return;
    var basis = H.huidig || POSES.plat, t0 = performance.now(), loopt = !!lopen;
    stopLopen();
    var f = function (t) {
      var k = Math.min(1, (t - t0) / 900), p = mix(basis, basis, 0);
      p.tilt = basis.tilt + Math.sin(k * Math.PI * 5) * 4 * (1 - k);
      tekenPoten(p);
      if (k < 1) H.anim = requestAnimationFrame(f); else { H.anim = null; tekenPoten(basis); if (loopt) startLopen(); }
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
      if (naam === "loopt" && !animeer) { tekenPoten(POSES.staat); H.poseNaam = "loopt"; startLopen(); return; }
      naarPose(naam, animeer ? (naam === "staat" ? 1500 : 1100) : 0, animeer && naam === "staat" && (H.poseNaam === "plat" || !H.poseNaam));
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
      var doelX = g[0] + 1 * g[2], doelY = g[1] - (H.huidig ? H.huidig.h : 12) * g[2] - 10 * g[2];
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
        n.setAttribute("transform", "translate(" + (g[0] + 50 * g[2]).toFixed(1) + " " + (g[1] + 2 * g[2]).toFixed(1) + ") scale(" + L.accu[2] + ")");
        n.classList.add("ingezet");
      } else n.classList.remove("ingezet");
    },
    klik: function () {
      var k = document.getElementById("klik"); if (!k) return;
      k.setAttribute("transform", "translate(0 " + (-(H.huidig ? H.huidig.h : 12)) + ")");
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
