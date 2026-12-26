/* OG-03 v0.1 · 3D Hal-illustratie (inline SVG + lokale 3D WebP-renders, geen WebGL, geen netwerk).
   Hergebruikt 3D-renders van hal, Go2, G1, begeleider, spotter, bezoeker, accu, lader, remote en tafel.
   Geen rood als foutsignaal; geen vallende robot met letsel in beeld; haak aan de schouderogen (nooit door het hoofd).
*/
(function () {
  "use strict";
  var H = { layout: "breed", staat: null };

  var PM = {
    accu: { x: -15.37, y: -17.23, w: 30.75, h: 21.25 },
    remote: { x: -24.75, y: -18.67, w: 46.5, h: 22.12 },
    tafel: { x: -38.25, y: -47.94, w: 76.5, h: 54.0 },
    lader: { x: -15.5, y: -14.49, w: 46.25, h: 20.88 },
    beg: { x: -30.75, y: -100.07, w: 43.62, h: 109.88 },
    pers: { x: -17.25, y: -94.7, w: 36.62, h: 98.0 },
    help: { x: -17.25, y: -97.7, w: 48.5, h: 107.5 },
    hal_breed: { x: -200, y: -110, w: 800, h: 510 },
    hal_smal: { x: -150, y: -155, w: 600, h: 540 }
  };

  var GO2_BEELD = { x: -70, y: -67.9, w: 140, h: 78.7 };
  var GO2_LED = { staan: [-48.0, -49.8], liggen: [-48.0, -15.7] };
  var G1_BEELD = { x: -46, y: -116, w: 92, h: 122 };

  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function img(naam, x, y, w, h, cls) {
    return '<image' + (cls ? ' class="' + cls + '"' : '') + ' href="img/' + naam + '.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"/>';
  }

  function prop(naam, tx, ty, sc) {
    var r = PM[naam.split("_")[0]];
    return '<g transform="translate(' + tx + ' ' + ty + ') scale(' + (sc || 1) + ')">' +
      '<ellipse cx="0" cy="0" rx="20" ry="5" fill="url(#gSchaduw)"/>' +
      img(naam, r.x, r.y, r.w, r.h, "prop3d") + '</g>';
  }

  function tag(x, y, tekst, id) {
    var smal = H.layout === "smal";
    var w = Math.round(tekst.length * (smal ? 6.0 : 5.7) + 14);
    var hh = smal ? 16 : 15;
    return '<g class="tag" id="' + id + '" transform="translate(' + x + ' ' + y + ')">' +
      '<rect x="' + (-w / 2) + '" y="' + (-hh / 2) + '" width="' + w + '" height="' + hh + '" rx="' + (hh / 2) + '" fill="#FFFFFF" fill-opacity="0.95" stroke="#36404D" stroke-width="0.9"/>' +
      '<text x="0" y="3.3" text-anchor="middle" class="taglabel">' + esc(tekst) + '</text></g>';
  }

  function ballon(x, y, tekst, align) {
    if (!tekst) return "";
    var w = Math.min(148, Math.max(58, Math.round(tekst.length * 5.6 + 18)));
    var h = 21;
    var bx = align === "right" ? x - w : (align === "left" ? x : x - w / 2);
    if (bx < 4) bx = 4;
    var maxW = H.layout === "smal" ? 296 : 396;
    if (bx + w > maxW) bx = maxW - w;
    return '<g class="ballon" transform="translate(' + bx + ' ' + y + ')">' +
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="9" fill="#FFFFFF" stroke="#1F2A3A" stroke-width="1.2"/>' +
      '<text x="' + (w / 2) + '" y="14" text-anchor="middle" class="ballontekst">' + esc(tekst) + '</text></g>';
  }

  function gantrySvg(cx, cy, touwStand) {
    /* Gantry: schematisch portaal, gele handlier op de linkerstaander, rode haak aan de schouderogen (nooit door het hoofd). */
    var s = '<g class="gantry">';
    /* Achterste staander en dwarsbalk (ruim boven het hoofd van de G1) */
    s += '<rect x="' + (cx - 64) + '" y="' + (cy - 160) + '" width="8" height="164" rx="2" fill="#4B5868" stroke="#1F2A3A" stroke-width="1"/>';
    s += '<rect x="' + (cx + 56) + '" y="' + (cy - 160) + '" width="8" height="164" rx="2" fill="#4B5868" stroke="#1F2A3A" stroke-width="1"/>';
    s += '<rect x="' + (cx - 68) + '" y="' + (cy - 166) + '" width="136" height="10" rx="2" fill="#36404D" stroke="#1F2A3A" stroke-width="1"/>';
    /* Gele handlier met slinger links */
    s += '<rect x="' + (cx - 74) + '" y="' + (cy - 92) + '" width="16" height="20" rx="3" fill="#E0A800" stroke="#1F2A3A" stroke-width="1"/>';
    s += '<line x1="' + (cx - 74) + '" y1="' + (cy - 82) + '" x2="' + (cx - 84) + '" y2="' + (cy - 76) + '" stroke="#1F2A3A" stroke-width="2.2" stroke-linecap="round"/>';
    /* Touw van lier naar bovenbalk en naar rode haak ruim boven het hoofd */
    s += '<line x1="' + (cx - 66) + '" y1="' + (cy - 92) + '" x2="' + (cx - 66) + '" y2="' + (cy - 161) + '" stroke="#1F2A3A" stroke-width="1.6"/>';
    s += '<line x1="' + (cx - 66) + '" y1="' + (cy - 161) + '" x2="' + cx + '" y2="' + (cy - 161) + '" stroke="#1F2A3A" stroke-width="1.6"/>';
    if (touwStand === "slap") {
      /* Duidelijk slap touw met boog */
      s += '<path d="M ' + cx + ' ' + (cy - 156) + ' Q ' + (cx + 22) + ' ' + (cy - 138) + ' ' + (cx + 3) + ' ' + (cy - 126) + '" fill="none" stroke="#1F2A3A" stroke-width="2" stroke-dasharray="4 2"/>';
    } else {
      /* Strak touw op spanning */
      s += '<line x1="' + cx + '" y1="' + (cy - 156) + '" x2="' + cx + '" y2="' + (cy - 126) + '" stroke="#1F2A3A" stroke-width="2.2"/>';
    }
    /* Rode haak ruim boven het hoofd + spreidstrop naar de twee schouderogen naast de nek */
    s += '<path d="M ' + (cx - 3) + ' ' + (cy - 128) + ' C ' + (cx - 3) + ' ' + (cy - 120) + ', ' + (cx + 4) + ' ' + (cy - 120) + ', ' + (cx + 4) + ' ' + (cy - 124) + '" fill="none" stroke="#E4002B" stroke-width="2.4" stroke-linecap="round"/>';
    s += '<line x1="' + cx + '" y1="' + (cy - 121) + '" x2="' + (cx - 13) + '" y2="' + (cy - 88) + '" stroke="#36404D" stroke-width="1.5"/>';
    s += '<line x1="' + cx + '" y1="' + (cy - 121) + '" x2="' + (cx + 13) + '" y2="' + (cy - 88) + '" stroke="#36404D" stroke-width="1.5"/>';
    s += '</g>';
    return s;
  }

  function laadboxSvg(cx, cy, geur) {
    var s = '<g transform="translate(' + cx + ' ' + cy + ')">';
    s += prop("tafel", 0, 20, 0.95);
    s += prop("lader", 22, -20, 0.72);
    /* Stalen veiligheids-laadbox (BAT-SAFE-stijl) op de tafel */
    s += '<g transform="translate(-26 -44)">';
    s += '<polygon points="0,12 10,4 42,4 32,12" fill="#5A6675" stroke="#1F2A3A" stroke-width="1"/>';
    s += '<rect x="0" y="12" width="32" height="24" rx="2" fill="#3B4552" stroke="#1F2A3A" stroke-width="1"/>';
    s += '<polygon points="32,12 42,4 42,28 32,36" fill="#2A323D" stroke="#1F2A3A" stroke-width="1"/>';
    s += '<rect x="7" y="18" width="18" height="6" rx="1" fill="#E0A800"/>';
    s += '<text x="16" y="23" text-anchor="middle" font-size="4.6" font-weight="700" fill="#1B2230">LAADBOX</text>';
    if (geur) {
      /* Subtiel geurwolkje-pictogram, geen realistisch vuur of rook */
      s += '<path d="M12,0 Q10,-6 14,-11 M20,1 Q18,-5 22,-10 M27,0 Q25,-6 29,-11" fill="none" stroke="#536575" stroke-width="1.8" stroke-linecap="round" class="geurlijn"/>';
    }
    s += '</g></g>';
    return s;
  }

  function render(container, staat, isSmal) {
    H.layout = isSmal ? "smal" : "breed";
    H.staat = staat || {};
    var smal = H.layout === "smal";
    var vb = smal ? "0 0 300 205" : "0 0 400 220";
    var halKey = smal ? "hal_smal" : "hal_breed";
    var hr = PM[halKey];

    var zX = smal ? 148 : 196, zY = smal ? 158 : 168, zRx = smal ? 88 : 108, zRy = smal ? 26 : 30;
    var robX = smal ? 148 : 196, robY = smal ? 162 : 174;
    var spotX = smal ? 38 : 52, spotY = smal ? 174 : 186;
    var begX = smal ? 262 : 344, begY = smal ? 174 : 188;

    var s = '<svg id="halsvg" viewBox="' + vb + '" role="img" aria-label="3D-hal met robot, rode zone en team">';
    s += '<defs>';
    s += '<radialGradient id="gSchaduw"><stop offset="0%" stop-color="#1B2230" stop-opacity="0.32"/><stop offset="100%" stop-color="#1B2230" stop-opacity="0"/></radialGradient>';
    s += '<pattern id="zPat" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="10" stroke="#C83E4D" stroke-width="2" stroke-opacity="0.28"/></pattern>';
    s += '</defs>';

    /* 3D Hal-achtergrond */
    s += img(halKey, hr.x, hr.y, hr.w, hr.h, "hal3d");

    /* Rode zone (veiligheidskleur + diagonaal patroon voor kleurenblindheid) */
    s += '<ellipse cx="' + zX + '" cy="' + zY + '" rx="' + zRx + '" ry="' + zRy + '" fill="url(#zPat)" stroke="#C83E4D" stroke-width="2" stroke-dasharray="6 3"/>';

    /* Bezoeker (buiten of in de rode zone) */
    if (staat.bezoeker === "inZone") {
      s += prop("pers_stap1", smal ? 98 : 132, smal ? 166 : 176, smal ? 0.88 : 0.92);
    } else if (staat.bezoeker === "buiten") {
      s += prop("pers_rust", smal ? 78 : 100, smal ? 132 : 138, smal ? 0.78 : 0.82);
    }

    /* Hoofdobject: Go2, G1 of Laadbox */
    if (staat.robot === "go2") {
      var gStand = staat.go2Stand === "liggen" ? "liggen" : "staan";
      var gScale = smal ? 0.86 : 0.92;
      var ledPt = GO2_LED[gStand];
      var ledCls = staat.led === "geel" ? "led-geel" : (staat.led === "groen" ? "led-groen" : "led-uit");
      s += '<g transform="translate(' + robX + ' ' + robY + ') scale(' + gScale + ')">';
      s += '<ellipse cx="0" cy="0" rx="54" ry="8" fill="url(#gSchaduw)"/>';
      s += img("go2_" + gStand, GO2_BEELD.x, GO2_BEELD.y, GO2_BEELD.w, GO2_BEELD.h, "robot3d");
      s += '<circle cx="' + ledPt[0] + '" cy="' + ledPt[1] + '" r="3.2" class="' + ledCls + '" stroke="#1B2230" stroke-width="0.7"/>';
      s += '</g>';
      if (staat.accuLaag) {
        var ax = smal ? 204 : 262, ay = smal ? 182 : 190;
        s += prop("accu", ax, ay, 0.92);
        s += '<g transform="translate(' + (ax - 16) + ' ' + (ay - 38) + ')">' +
          '<rect x="0" y="0" width="38" height="16" rx="4" fill="#FFFFFF" stroke="#1F2A3A" stroke-width="1"/>' +
          '<rect x="3" y="4" width="6" height="8" rx="1" fill="#D97706"/>' +
          '<text x="23" y="11.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1B2230">' + staat.accuLaag + '%</text></g>';
      }
    } else if (staat.robot === "g1") {
      if (staat.gantry) {
        s += gantrySvg(robX, robY, staat.touw || "strak");
      }
      if (staat.g1Stand !== "verborgen") {
        var g1f = staat.g1Stand === "slap" ? "g1_slap" : (staat.g1Stand === "stap" ? "g1_stapL" : "g1_klaar");
        var sc1 = smal ? 0.88 : 0.96;
        s += '<g transform="translate(' + robX + ' ' + robY + ') scale(' + sc1 + ')">';
        s += '<ellipse cx="0" cy="0" rx="28" ry="6" fill="url(#gSchaduw)"/>';
        s += img(g1f, G1_BEELD.x, G1_BEELD.y, G1_BEELD.w, G1_BEELD.h, "robot3d");
        s += '</g>';
      }
    } else if (staat.robot === "laadbox") {
      s += laadboxSvg(robX, robY - 12, !!staat.geur);
    }

    /* Spotter links, Begeleider rechts */
    s += prop(staat.spotter === "hand" ? "help_zwaai1" : "help_rust", spotX, spotY, smal ? 0.88 : 0.94);
    var begFrame = staat.beg === "op" ? "beg_op" : (staat.beg === "duim" ? "beg_duim" : "beg_rust");
    s += prop(begFrame, begX, begY, smal ? 0.88 : 0.94);

    /* Banner "Zone dicht" indien actief (S3, S8, S10) */
    if (staat.zoneDicht) {
      var bw = 132, bx = zX - bw / 2, by = smal ? 18 : 16;
      s += '<g class="zonedicht" transform="translate(' + bx + ' ' + by + ')">' +
        '<rect x="0" y="0" width="' + bw + '" height="22" rx="11" fill="#1F2A3A"/>' +
        '<text x="' + (bw / 2) + '" y="14.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">ZONE DICHT</text></g>';
    }

    /* Labels op vaste, niet-overlappende plekken */
    s += tag(spotX + 4, smal ? 194 : 206, "Spotter", "tag-spotter");
    s += tag(begX - 6, smal ? 194 : 206, "Begeleider", "tag-beg");
    s += tag(zX, smal ? 194 : 206, "Rode zone", "tag-zone");
    if (staat.bezoeker === "inZone") {
      s += tag(smal ? 102 : 132, smal ? 66 : 70, "Bezoeker", "tag-bez");
    }
    if (staat.gantry) {
      s += tag(robX, smal ? 22 : 20, staat.touw === "slap" ? "Touw slap" : "Touw strak", "tag-touw");
    }

    /* Spreekballonnen */
    if (staat.ballonSpotter) s += ballon(spotX + 6, smal ? 46 : 52, staat.ballonSpotter, "left");
    if (staat.ballonBeg) s += ballon(begX + 12, smal ? 46 : 52, staat.ballonBeg, "right");
    if (staat.ballonBediener) s += ballon(zX, smal ? 42 : 44, staat.ballonBediener, "center");

    s += '</svg>';
    container.innerHTML = s;
  }

  function tagCheck() {
    var svg = document.getElementById("halsvg");
    if (!svg) return { ok: true, fouten: [] };
    var sr = svg.getBoundingClientRect();
    var tags = Array.prototype.slice.call(svg.querySelectorAll(".tag"));
    var boxen = tags.map(function (t) {
      var r = t.getBoundingClientRect();
      return { id: t.id, l: r.left, r: r.right, t: r.top, b: r.bottom };
    });
    var fouten = [];
    for (var i = 0; i < boxen.length; i++) {
      var a = boxen[i];
      if (a.l < sr.left - 2 || a.r > sr.right + 2 || a.t < sr.top - 2 || a.b > sr.bottom + 2) {
        fouten.push("buiten:" + a.id);
      }
      for (var j = i + 1; j < boxen.length; j++) {
        var b = boxen[j];
        if (a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1) {
          fouten.push("overlap:" + a.id + "+" + b.id);
        }
      }
    }
    return { ok: fouten.length === 0, fouten: fouten };
  }

  window.STOPS_SCENE = { render: render, tagCheck: tagCheck };
})();
