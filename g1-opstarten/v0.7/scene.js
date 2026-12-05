/* OG-02 v0.7 · Gantry-illustratie (inline SVG + lokale WebP-renders, geen netwerk).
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

  function schoen(x, schaal) {
    /* Lage veiligheidsschoen: donkerbruin leer (contrasteert met de broek), grijze neus, donkere zool. */
    return '<g transform="translate(' + x + " 0) scale(" + schaal + ' 1)">' +
      '<path d="M-4.6 -0.05Q-4.8 1.1 -2.2 1.25L6.8 1.2Q8.8 1.0 8.95 0.12L8.6 -1.5L-4.4 -1.4Z" fill="#1A1610"/>' +
      '<path d="M-4.2 -1.4L-3.5 -7.4Q-3.0 -8.6 -0.9 -8.7L2.0 -8.7Q3.2 -8.6 3.35 -7.3L3.6 -4.5L7.1 -2.45Q8.7 -2.0 8.7 -1.5L-4.2 -1.4Z" fill="#3A2F27" stroke="#12100C" stroke-width=".32"/>' +
      '<path d="M-2.6 -7.6Q0.4 -8.4 2.6 -7.2L3.0 -4.8Q0.6 -5.6 -2.2 -4.8Z" fill="#4A3D33" opacity=".7"/>' +
      '<path d="M3.55 -4.7L7.1 -2.45Q8.6 -2.0 8.65 -1.5L3.7 -1.45Q3.2 -3.0 3.55 -4.7Z" fill="#6B717A"/>' +
      "</g>";
  }

  function persoon(o) {
    /* Oorsprong = tussen de voeten. Hoogte ~ 99 (tags en ballonnen rekenen hierop).
       3/4-aanzicht, in lokale coördinaten kijkend naar rechts; spiegelen gebeurt in plaatsPersonen. */
    var shirt = o.shirt, broek = o.broek, huid = o.huid, haarK = o.haarkleur;
    var shirtD = tint(shirt, 0.78), shirtL = tint(shirt, 1.14), broekD = tint(broek, 0.72), huidD = tint(huid, 0.82), haarD = tint(haarK, 0.75);
    var s = schaduw(17, 4.2);
    /* Schoenen eerst, daarna de pijpen eroverheen (broek valt over de schacht). */
    s += schoen(-4.4, 0.9);
    s += schoen(5.2, 1);
    s += '<path d="M-9.6 -49Q-10.8 -27 -8.2 -4.6L-2.8 -4.6Q-1.8 -26.5 -1.2 -47Z" fill="' + broekD + '"/>';
    /* Achterste arm (links), eventueel met klembord */
    s += '<g id="' + o.id + 'armL">';
    if (o.rol === "beg") {
      s += '<path d="M-9.2 -74Q-15.2 -70 -16.4 -62L-15.2 -54Q-14.4 -51 -11.6 -52Q-9.6 -53 -10.4 -57L-11.2 -66Q-10.2 -72 -7.6 -74Z" fill="' + shirtD + '"/>';
      s += '<ellipse cx="-14.4" cy="-51.2" rx="3.1" ry="3.3" fill="' + huid + '"/>';
      s += '<g transform="translate(-15.5 -56) rotate(-16)">' +
        '<rect x="-4.3" y="-6.6" width="9.2" height="12.4" rx=".7" fill="#EDE9DD" stroke="#2B3038" stroke-width=".5"/>' +
        '<rect x="-2" y="-7.8" width="4.2" height="2.1" rx=".35" fill="#F7F4EA" stroke="#2B3038" stroke-width=".4"/>' +
        '<path d="M-2.5 -3.6h5.2M-2.5 -1.3h5.2M-2.5 1h5.2M-2.5 3.2h3.2" stroke="#5B6676" stroke-width=".55"/>' +
        "</g>";
    } else {
      s += '<path d="M-10.2 -73.2Q-13.6 -71.6 -14.0 -67.2L-15.6 -49.2Q-15.8 -46.2 -13.8 -46.0Q-11.8 -46.0 -12.0 -49.0L-10.6 -67.0Q-10.2 -72.0 -8.4 -73.6Z" fill="' + shirtD + '"/>';
      s += '<ellipse cx="-14.6" cy="-44.6" rx="2.9" ry="3.2" fill="' + (o.handschoen || huid) + '"/>';
    }
    s += "</g>";
    /* Romp en broek (voorste been) */
    s += '<path d="M1.0 -47.5Q1.8 -26 2.4 -4.5L9.2 -4.5Q10.6 -26 10.0 -49.5Z" fill="' + broek + '"/>';
    s += '<path d="M5.5 -46.5L6.1 -6.2" stroke="' + broekD + '" stroke-width=".55" fill="none" opacity=".55"/>';
    s += '<path d="M-10.2 -50.6H10.6Q11.2 -47.6 10.0 -47L-9.4 -47Q-10.6 -47.8 -10.2 -50.6Z" fill="' + broekD + '"/>';
    s += '<rect x="-1.3" y="-50.8" width="3.4" height="3.5" rx=".45" fill="#C4A15A"/>';
    /* Shirt / polo */
    s += '<path d="M-11.6 -73.5Q-13.6 -77.4 -6.8 -78.4L7.6 -78.4Q14.2 -77.2 13.0 -72.6L11.4 -50.2L-10.4 -50.2Z" fill="' + shirt + '"/>';
    s += '<path d="M1.4 -77.8L12.2 -73L10.8 -50.2L1.6 -50.2Z" fill="' + shirtL + '" opacity=".38"/>';
    s += '<path d="M-4.6 -78.4L-0.2 -70.8L0.8 -70.8L5.0 -78.4" fill="none" stroke="' + shirtD + '" stroke-width="2.2" stroke-linejoin="round"/>';
    s += '<path d="M-3.6 -78.2L0.3 -72.4L4.2 -78.2" fill="' + shirtL + '" opacity=".55"/>';
    if (o.rol === "helper") {
      s += '<path d="M-0.6 -74.5V-56.5" stroke="' + shirtD + '" stroke-width="1.2"/>';
      s += '<circle cx="0.5" cy="-71.2" r=".45" fill="' + shirtL + '"/><circle cx="0.5" cy="-67.6" r=".45" fill="' + shirtL + '"/>';
    }
    /* Veiligheidshesje (geel met zilveren banen, geen rood als signaal) */
    if (o.hesje) {
      s += '<path d="M-11.4 -74.6Q-12.8 -77.6 -6.4 -78.4L-1.0 -78.2L-0.2 -50.2L-10.2 -50.2Z" fill="url(#gHesje)" stroke="#C49208" stroke-width=".3"/>';
      s += '<path d="M8.0 -78.4Q13.8 -77 12.6 -72.8L11.2 -50.2L2.2 -50.2L1.6 -78.2Z" fill="url(#gHesje)" stroke="#C49208" stroke-width=".3"/>';
      s += '<path d="M-10.6 -64.6H-0.5M2.0 -64.6H11.7M-10.4 -57.6H-0.4M2.0 -57.6H11.5" stroke="url(#gHesjeBand)" stroke-width="2.35"/>';
      s += '<path d="M-9.6 -76.6L-8.4 -67.8M9.8 -76.6L10.6 -67.8" stroke="url(#gHesjeBand)" stroke-width="2"/>';
      s += '<g transform="translate(-6.2 -69.4)"><rect x="-3.3" y="-2.7" width="7.2" height="6.1" rx=".55" fill="#F7F4EA" stroke="#2B3038" stroke-width=".35"/>' +
        '<rect x="-3.3" y="-2.7" width="7.2" height="1.55" fill="#1F2A3A"/>' +
        '<rect x="-1.4" y="-0.4" width="3.3" height="3.1" rx=".3" fill="none" stroke="#2B3038" stroke-width=".4"/>' +
        '<path d="M-0.8 0.7h2M-0.8 1.6h2" stroke="#2B3038" stroke-width=".35"/></g>';
    }
    if (o.rol === "touw") {
      s += '<g transform="translate(6.4 -65.2)"><rect x="-3.8" y="-3.8" width="7.6" height="7.6" rx="1.1" fill="#244E64" stroke="#163242" stroke-width=".4"/>' +
        '<path d="M-0.5 -2.3V0.3Q-0.5 2.1 1.5 2.1Q3.1 2.1 3.1 0.8" fill="none" stroke="#EDE9DD" stroke-width=".85" stroke-linecap="round"/>' +
        '<circle cx="-0.5" cy="-2.5" r=".85" fill="none" stroke="#EDE9DD" stroke-width=".75"/></g>';
    }
    if (o.rol === "helper") {
      s += '<path d="M-2.2 -76.2L-3.6 -58.2M4.6 -76.2L3.6 -58.2" stroke="#1F2A3A" stroke-width=".7" fill="none"/>';
      s += '<g transform="translate(0 -55.6)"><rect x="-4.1" y="0" width="8.2" height="6" rx=".45" fill="#F7F4EA" stroke="#2B3038" stroke-width=".4"/>' +
        '<rect x="-4.1" y="0" width="8.2" height="1.5" fill="#2B4A36"/>' +
        '<circle cx="-1.7" cy="3.5" r="1.15" fill="' + huid + '"/>' +
        '<path d="M0.7 2.7h2.5M0.7 4.1h2.1" stroke="#5B6676" stroke-width=".45"/></g>';
    }
    /* Voorste arm (rechts). Schouder-draaipunt (11,-70) blijft, voor touw, zwaaien en duim. */
    s += '<g id="' + o.id + 'armR">';
    if (o.rol === "touw") {
      /* In de zone: hand op borsthoogte bij het touw. Erbuiten: hangende arm (apart pad). */
      s += '<g id="tarmRin">';
      s += '<path d="M8.6 -73.0Q13.8 -72.2 15.0 -67.2L17.2 -61.0Q17.8 -58.2 15.2 -57.2Q12.6 -56.8 12.2 -60.0L10.8 -66.8Q9.8 -71.8 7.6 -73.4Z" fill="' + shirt + '"/>';
      s += '<path d="M13.8 -66.6L15.8 -60.2" stroke="' + shirtL + '" stroke-width="1.05" opacity=".35"/>';
      s += '<ellipse cx="16.8" cy="-58.2" rx="3.25" ry="3.4" fill="' + (o.handschoen || huid) + '"/>';
      s += '<ellipse cx="19.0" cy="-59.4" rx="1.2" ry="1.5" fill="' + tint(o.handschoen || huid, 0.9) + '"/>';
      s += '</g><g id="tarmRuit" display="none">';
      s += '<path d="M8.2 -73.2Q13.6 -72.2 14.2 -67L17.0 -48.2Q17.4 -44.4 14.6 -44.1Q12.2 -43.9 12.4 -48L10.2 -67Q9.6 -72.2 7.2 -73.6Z" fill="' + shirt + '"/>';
      s += '<ellipse cx="16.0" cy="-42.6" rx="3.4" ry="3.7" fill="' + (o.handschoen || huid) + '"/>';
      s += '<ellipse cx="18.3" cy="-44.4" rx="1.25" ry="1.7" fill="' + tint(o.handschoen || huid, 0.9) + '"/>';
      s += "</g>";
    } else {
      s += '<path d="M8.2 -73.2Q13.6 -72.2 14.2 -67L17.0 -48.2Q17.4 -44.4 14.6 -44.1Q12.2 -43.9 12.4 -48L10.2 -67Q9.6 -72.2 7.2 -73.6Z" fill="' + shirt + '"/>';
      s += '<path d="M13.4 -66.5L15.6 -48.2" stroke="' + shirtL + '" stroke-width="1.1" opacity=".35"/>';
      if (o.handschoen) {
        s += '<ellipse cx="16.0" cy="-42.6" rx="3.5" ry="3.8" fill="' + o.handschoen + '"/>' +
          '<ellipse cx="18.3" cy="-44.4" rx="1.25" ry="1.7" fill="' + tint(o.handschoen, 0.9) + '"/>' +
          '<path d="M13.4 -45.2H18.6" stroke="' + tint(o.handschoen, 0.7) + '" stroke-width=".45"/>';
      } else {
        s += '<ellipse cx="16.0" cy="-42.6" rx="3.4" ry="3.7" fill="' + huid + '"/>' +
          '<ellipse cx="18.4" cy="-44.3" rx="1.25" ry="1.65" fill="' + huid + '"/>';
      }
    }
    s += "</g>";
    /* Hals en hoofd */
    s += '<path d="M-2.5 -82.4L-1.5 -75.8L3.8 -75.8L3.1 -82.4Z" fill="' + huidD + '"/>';
    if (o.haar === "lang") {
      s += '<path d="M-7.4 -92Q-9.2 -102 1.3 -102.6Q11.2 -101.2 10.6 -90.2Q11 -84 8.4 -77.8Q6.2 -79.4 6.0 -86Q0.6 -91 -6.2 -86Q-7.4 -81.5 -8.6 -77.6Q-10.2 -84.2 -7.4 -92Z" fill="' + haarK + '"/>';
      s += '<path d="M-7.6 -88.5Q-14.2 -86.5 -13.4 -78.2Q-11 -75.8 -8.2 -80Q-8.6 -84.5 -6.8 -88.5Z" fill="' + haarD + '"/>';
    } else {
      s += '<path d="M-7.4 -91.5Q-8.4 -101.2 1.3 -102Q10.6 -101 10.2 -90.2Q8.8 -94.5 5.4 -96.2Q1.0 -98.4 -3.8 -96Q-6.6 -94.2 -7.4 -91.5Z" fill="' + haarK + '"/>';
    }
    s += '<ellipse cx="1.15" cy="-90.1" rx="8.55" ry="9.55" fill="' + huid + '"/>';
    s += '<path d="M-5.6 -86.6Q-2.2 -80.6 2.0 -80.5Q6.6 -80.8 8.4 -86.2Q8.8 -88.6 8.4 -90" fill="' + huid + '"/>';
    s += '<path d="M1.2 -99.2Q8.8 -98.2 9.8 -90Q9.5 -83.8 5.2 -81.5Q3 -87.2 1.2 -90.1Z" fill="' + huidD + '" opacity=".3"/>';
    s += '<ellipse cx="-6.55" cy="-89.4" rx="1.95" ry="2.55" fill="' + huidD + '"/><ellipse cx="-6.35" cy="-89.4" rx="1.05" ry="1.45" fill="' + huid + '" opacity=".55"/>';
    /* Gezicht: ogen, wenkbrauwen, neus, mond (eenvoudig, leesbaar op 360 px) */
    s += '<ellipse cx="-0.55" cy="-90.35" rx="2.15" ry="1.85" fill="#FBF8F4"/><circle cx="0.05" cy="-90.35" r="1.15" fill="#3A2C22"/><circle cx="0.05" cy="-90.35" r="0.7" fill="#1B2230"/><circle cx="0.5" cy="-90.8" r="0.32" fill="#fff"/>';
    s += '<ellipse cx="4.65" cy="-90.15" rx="1.7" ry="1.55" fill="#FBF8F4"/><circle cx="5.05" cy="-90.15" r="0.95" fill="#3A2C22"/><circle cx="5.05" cy="-90.15" r="0.58" fill="#1B2230"/><circle cx="5.38" cy="-90.52" r="0.26" fill="#fff"/>';
    s += '<path d="M-2.7 -90.7Q-0.55 -92.35 1.5 -90.85" fill="none" stroke="' + huidD + '" stroke-width=".45"/>';
    s += '<path d="M3.05 -90.45Q4.65 -91.85 6.3 -90.4" fill="none" stroke="' + huidD + '" stroke-width=".4"/>';
    s += '<path d="M-2.55 -92.75Q-0.3 -93.85 1.55 -92.6" fill="none" stroke="' + haarD + '" stroke-width=".9" stroke-linecap="round"/>';
    s += '<path d="M3.35 -92.5Q4.85 -93.45 6.45 -92.25" fill="none" stroke="' + haarD + '" stroke-width=".8" stroke-linecap="round"/>';
    s += '<path d="M2.15 -91.15Q4.7 -89.45 3.55 -86.7" fill="none" stroke="' + huidD + '" stroke-width=".7" stroke-linecap="round"/>';
    s += '<ellipse cx="3.85" cy="-86.55" rx="1.05" ry="0.65" fill="' + huidD + '" opacity=".35"/>';
    s += '<path d="M0.55 -84.15Q2.45 -83.15 4.25 -84.05" fill="none" stroke="' + tint(huid, 0.62) + '" stroke-width=".7" stroke-linecap="round"/>';
    /* Pony / voorhaar over het voorhoofd */
    if (o.haar === "lang") {
      s += '<path d="M-6.6 -93.5Q-4.2 -100.2 1.4 -100.6Q7.2 -100.4 10.0 -94.8Q7.4 -97.6 3.2 -97.2Q-1.6 -96.6 -5.2 -93.2Z" fill="' + haarK + '"/>';
    } else {
      s += '<path d="M-6.4 -93.2Q-3.8 -99.8 1.3 -100.2Q6.6 -99.8 9.6 -94.6Q6.6 -97.2 2.6 -97Q-2.2 -96.6 -5.2 -93Z" fill="' + haarK + '"/>';
      s += '<path d="M-7.2 -92.2Q-8.0 -88.6 -6.5 -86.2Q-6.8 -89.5 -6.2 -92.2Z" fill="' + haarK + '"/>';
    }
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
    if (H.layout !== "smal") s += '<g id="gantrybord" transform="translate(290 80)"><rect width="60" height="22" rx="3" fill="#1F2A3A"/>' +
      '<g transform="translate(5 4) scale(.062)" fill="#E4002B"><path d="M0 0H149L202 53V102L133 140V54H0Z"/><path d="M0 78H60V220H0Z"/><path d="M70 80L212 220H128L70 162Z"/></g>' +
      '<text x="22" y="14" class="bordtekst">GANTRY</text></g>';
    s += '<rect x="-800" y="' + (v - 3) + '" width="2000" height="4" fill="#E4002B" opacity=".85"/>';
    s += '<rect x="-800" y="' + v + '" width="2000" height="800" fill="url(#gVloer)"/><rect x="-800" y="' + v + '" width="2000" height="10" fill="url(#gPlint)"/>';
    for (var i = -6; i <= 6; i++) s += '<line x1="' + (W / 2 + i * 34) + '" y1="' + v + '" x2="' + (W / 2 + i * 70) + '" y2="' + (Hh + 20) + '" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>';
    return s;
  }

  function zoneSvg(L) {
    var z = L.zone;
    return '<g id="zone"><rect id="zonevlak" x="' + z[0] + '" y="' + z[1] + '" width="' + z[2] + '" height="' + z[3] + '" rx="10" fill="#E4002B" fill-opacity=".08" stroke="#E4002B" stroke-width="1.4" stroke-dasharray="6 4"/>' +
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
    // gele handlier met slinger op de linkerstaander (geen elektrische takel)
    var wy = yb - 68;
    s += '<g id="lier"><rect x="' + (a - 6.5) + '" y="' + (wy - 9) + '" width="13" height="18" rx="2.5" fill="#F2B705" stroke="#8A6A00" stroke-width=".8"/>' +
      '<rect x="' + (a - 4.2) + '" y="' + (wy - 5.2) + '" width="8.4" height="10.4" rx="1.5" fill="#D9A100"/>' +
      '<line x1="' + a + '" y1="' + wy + '" x2="' + (a + 9.5) + '" y2="' + (wy + 5) + '" stroke="#36404D" stroke-width="1.7" stroke-linecap="round"/>' +
      '<circle cx="' + (a + 9.5) + '" cy="' + (wy + 5) + '" r="2" fill="#1B2230"/><circle cx="' + a + '" cy="' + wy + '" r="1.3" fill="#8A6A00"/></g>';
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
    s += '<rect id="g1hoofd" x="0" y="0" width="10" height="10" fill="none" pointer-events="none"/>';
    s += g1AccuSvg();

    s += "</g></g>";
    return s;
  }

  function touwSvg() {
    return '<g id="touwgroep" class="obj" data-obj="touw" tabindex="-1"><rect class="sel" id="touwsel" x="0" y="0" width="10" height="10" rx="6"/>' +
      '<path id="touwlijn" d="" stroke="#C98A2B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path id="touwVerticaal" d="" stroke="#C98A2B" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path id="touwogen" d="" stroke="#C98A2B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g id="schouderogen"></g>' +
      '<g id="haak"><path d="M0 -6 V2 M0 2 Q-5 2 -5 7 Q-5 12 0 12 Q5 12 5 7" stroke="#E4002B" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="-3" y="-9" width="6" height="5" rx="1" fill="#2B3038"/><path id="klep" d="M0.3 3.4 L4.9 6.9" stroke="#2B3038" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>' +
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
  /* Eigen tekening van het packvlak (geen kopie van Unitree-figuren): klem boven en onder, vier ledjes, knop aan de rand naar de rug (rechts in dit aanzicht). */
  function packVlak(id, x, y, w, h) {
    var l = x + 2.2, rgt = x + w - 2.2, mid = x + w / 2, top = y + 2.2, bot = y + h - 2.2, cy = y + h * 0.52;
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
      n.setAttribute("class", aan && leeg && i === 1 ? "ledknip" : "");
      n.setAttribute("fill", !aan ? "#B7BDC4" : (leeg && i > 1 ? "#B7BDC4" : (aan ? "#1A9C3E" : "#B7BDC4")));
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
    return '<g id="accu" class="obj" data-obj="accu" tabindex="-1"><rect class="sel" x="-16" y="-22" width="32" height="28" rx="5"/>' +
      packVlak("karpack", -11, -18, 22, 20) + "</g>";
  }
  function remoteSvg() {
    return '<g id="remote" class="obj" data-obj="remote" tabindex="-1"><rect class="sel" x="-17" y="-16" width="34" height="20" rx="5"/>' +
      '<path d="M-13 -2 Q-15 -10 -9 -11 L9 -11 Q15 -10 13 -2 Q12 2 8 1 L4 -3 L-4 -3 L-8 1 Q-12 2 -13 -2Z" fill="#2B2F36"/>' +
      '<circle cx="-7" cy="-7" r="2" fill="#555"/><circle cx="7" cy="-7" r="2" fill="#555"/><circle id="rled" cx="3" cy="-9.5" r="1.1" fill="#8A96A3"/></g>';
  }

  function bouwSvg(L) {
    var s = '<svg xmlns="' + NS + '" viewBox="' + L.vb.join(" ") + '" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="scenetitel">';
    s += '<title id="scenetitel">De G1 in de gantry, met een gele handlier met slinger, touw en rode haak met klep, de touwbediener (tweede medewerker), de begeleider en een kar met accu en afstandsbediening</title>';
    s += "<defs>" +
      '<linearGradient id="gMuur" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#EEF2F6" stop-opacity="0"/><stop offset="1" stop-color="#C9D2DC"/></linearGradient>' +
      '<linearGradient id="gVloer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9C3CE"/><stop offset=".25" stop-color="#CCD4DD"/><stop offset="1" stop-color="#D8DEE5"/></linearGradient>' +
      '<linearGradient id="gPlint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2A3A" stop-opacity=".28"/><stop offset="1" stop-color="#1F2A3A" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="gRaam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9E8F5"/><stop offset="1" stop-color="#A9C3DA"/></linearGradient>' +
      '<radialGradient id="gSchaduw"><stop offset="0" stop-color="#1B2230" stop-opacity=".38"/><stop offset="1" stop-color="#1B2230" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gHesje" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6DE55"/><stop offset="1" stop-color="#E8B40A"/></linearGradient>' +
      '<linearGradient id="gHesjeBand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4F7FA"/><stop offset=".5" stop-color="#C5CDD6"/><stop offset="1" stop-color="#F4F7FA"/></linearGradient>' +
      '<linearGradient id="gSchoen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A414C"/><stop offset="1" stop-color="#1B2230"/></linearGradient>' +
      "</defs>";
    s += achtergrond(L) + zoneSvg(L);
    s += '<g id="kar" class="obj" data-obj="accu" transform="translate(' + L.kar[0] + " " + L.kar[1] + ") scale(" + L.kar[2] + ')">' + karSvg() + "</g>";
    s += '<g id="schemapos" transform="translate(' + L.schema[0] + " " + L.schema[1] + ')">' + accuSchemaSvg() + "</g>";
    s += '<g id="accupos" transform="translate(' + (L.kar[0] - 12 * L.kar[2]) + " " + (L.kar[1] - 42 * L.kar[2]) + ") scale(" + (L.kar[2] * 1.1) + ')">' + accuSvg() + "</g>";
    s += '<g id="remotepos" transform="translate(' + (L.kar[0] + 16 * L.kar[2]) + " " + (L.kar[1] - 42 * L.kar[2]) + ") scale(" + (L.kar[2] * 1.05) + ')">' + remoteSvg() + "</g>";
    s += gantrySvg(L) + g1Svg() + touwSvg();
    s += '<g id="touwbed" class="obj" data-obj="touw" tabindex="-1"><rect class="sel" x="-22" y="-106" width="46" height="110" rx="8"/>' + persoon({ id: "t", rol: "touw", shirt: "#2F6F8F", broek: "#2B3038", huid: "#C98E6B", haar: "kort", haarkleur: "#2A1E16", hesje: false, handschoen: "#6D6A62" }) + "</g>";
    s += '<g id="begeleider" class="obj" data-obj="begeleider" tabindex="-1"><rect class="sel" x="-24" y="-106" width="50" height="110" rx="8"/>' + persoon({ id: "b", rol: "beg", shirt: "#36404D", broek: "#1F2A3A", huid: "#E0B593", haar: "lang", haarkleur: "#5A3A22", hesje: true }) + "</g>";
    s += '<g id="helper" class="obj" data-obj="helper" tabindex="-1" display="none"><rect class="sel" x="-22" y="-106" width="46" height="110" rx="8"/>' + persoon({ id: "h", rol: "helper", shirt: "#3E7D4F", broek: "#2B3038", huid: "#8D5B3E", haar: "kort", haarkleur: "#1B1410" }) + "</g>";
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
    var L = H.L, k = L.k / 0.2, cx = L.cx, top = L.beam + 4, haakY, lijn, ogen = ""; /* haak hangt onder de katrol van het frame, niet mee met stappen */
    var hookSchaal = k * 0.9, hookOnder = 12 * hookSchaal, kopY = g.kop[1];
    var minGap = 12 * k; /* lucht tussen onderkant haak en bovenkant hoofd */
    if (G.haak === "vast") {
      var speling = G.spanning ? 0 : 2.4 * k;
      haakY = kopY - minGap - hookOnder + speling;
      if (haakY + hookOnder > kopY - 8 * k) haakY = kopY - 8 * k - hookOnder;
      var hx = cx, hy = haakY + hookOnder, hd = g.hoofd;
      function boog(doel) {
        var outX = doel[0] < hx ? hd.x - 7 * k : hd.x + hd.w + 7 * k;
        if (doel[0] < hx) outX = Math.min(outX, doel[0] - 5 * k);
        else outX = Math.max(outX, doel[0] + 5 * k);
        /* eerst op haakhoogte naar buiten (boven het hoofd), dan pas naar het schouderoog zakken */
        return "L" + outX.toFixed(1) + " " + hy.toFixed(1) + " Q" + outX.toFixed(1) + " " + (doel[1] - 3 * k).toFixed(1) + " " + doel[0].toFixed(1) + " " + doel[1].toFixed(1);
      }
      ogen = "M" + hx.toFixed(1) + " " + hy.toFixed(1) + " " + boog(g.oogL) + " M" + hx.toFixed(1) + " " + hy.toFixed(1) + " " + boog(g.oogR);
    } else haakY = top + 16 * k;
    /* touw van de trommel van de handlier langs de staander en over de ligger tot de katrol; de val naar de haak is apart (boven het hoofd) */
    var lierY = L.basis - 68;
    lijn = "M" + (L.postL + 3).toFixed(1) + " " + (lierY - 9).toFixed(1) + " L" + (L.postL + 4) + " " + (L.beam - 2) + " L" + L.cx + " " + (L.beam - 2);
    $("touwlijn").setAttribute("d", lijn);
    var vert = "M" + (L.cx + 4.5).toFixed(1) + " " + top + " L" + cx.toFixed(1) + " " + haakY.toFixed(1);
    $("touwVerticaal").setAttribute("d", vert);
    $("touwogen").setAttribute("d", ogen);
    var kl = $("klep"); if (kl) kl.setAttribute("transform", G.haak === "vast" ? "" : "rotate(-42 0.3 3.4)");
    $("haak").setAttribute("transform", "translate(" + cx.toFixed(1) + " " + haakY.toFixed(1) + ") scale(" + hookSchaal.toFixed(2) + ")");
    var r = 2.6 * L.k, so = $("schouderogen");
    if (so) {
      so.innerHTML = '<circle cx="' + g.oogL[0].toFixed(1) + '" cy="' + g.oogL[1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#F7F4EA" stroke="#2B3038" stroke-width="1.2"/>' +
        '<circle cx="' + g.oogR[0].toFixed(1) + '" cy="' + g.oogR[1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#F7F4EA" stroke="#2B3038" stroke-width="1.2"/>';
    }
    var y0 = L.beam - 6;
    $("touwhit").setAttribute("x", (cx - 14 * k).toFixed(1)); $("touwhit").setAttribute("y", y0); $("touwhit").setAttribute("width", (28 * k).toFixed(1)); $("touwhit").setAttribute("height", (haakY + 16 * k - y0).toFixed(1));
    $("touwsel").setAttribute("x", (cx - 16 * k).toFixed(1)); $("touwsel").setAttribute("y", y0); $("touwsel").setAttribute("width", (32 * k).toFixed(1)); $("touwsel").setAttribute("height", (haakY + 18 * k - y0).toFixed(1));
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
    try { hoofd = hoofdEl ? hoofdEl.getBBox() : null; } catch (e) { hoofd = null; }
    try { haak = haakEl ? haakEl.getBBox() : null; } catch (e2) { haak = null; }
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
    geo: function () { return g1Geo(); },
    haakCheck: function () { return haakCheck(); },
    legTags: function () { legTags(); },
    tagCheck: function (o) { return tagCheck(o); }
  };
  Object.defineProperty(API, "snel", { set: function (b) { H.snel = !!b; }, get: function () { return H.snel; } });
  window.GANTRY = API;
})();
