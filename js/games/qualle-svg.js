/* ==========================================================================
   jellyqda drift & play  ·  js/games/qualle-svg.js
   --------------------------------------------------------------------------
   Zeichnet eine Qualle als SVG. Farbe aus dem Dateinamen, Tentakel aus der Zahl
   der Aufrufe, Gesicht aus der Laune. Animation per CSS (css/12-quallen.css).

   Stellt bereit: jellySvg
   Braucht:       core/* (zur Laufzeit über window.JQLW.api)
   ========================================================================== */
"use strict";

var MOODCOL = { strahlend: 1, zufrieden: .85, hungrig: .55, blass: .2, baby: .9, egg: .5 };
function jellySvg(f, o) {
  o = o || {};
  var j = J(f.id), st = o.stage != null ? o.stage : stageOf(j), md = o.mood || mood(j), h = hash(f.file) % 360, h2 = hash(f.name) % 40 - 20;
  var sat = Math.round(70 * MOODCOL[md]), hue = (h + h2 + 360) % 360;
  var body = "hsl(" + hue + "," + sat + "%,62%)", deep = "hsl(" + hue + "," + sat + "%,42%)", glow = "hsl(" + hue + ",90%,75%)";
  var size = o.size || 80, out = "";
  var face = function (cx, cy, s) {
    var eyes = md === "blass" ? '<path d="M' + (cx - 6 * s) + "," + cy + " h" + 4 * s + " M" + (cx + 2 * s) + "," + cy + " h" + 4 * s + '" stroke="#1b2a3a" stroke-width="' + 1.6 * s + '" stroke-linecap="round"/>'
      : '<circle cx="' + (cx - 5 * s) + '" cy="' + cy + '" r="' + 1.9 * s + '" fill="#1b2a3a"/><circle cx="' + (cx + 5 * s) + '" cy="' + cy + '" r="' + 1.9 * s + '" fill="#1b2a3a"/>';
    var y = cy + 5 * s, mouth = md === "strahlend" || md === "baby" ? '<path d="M' + (cx - 4 * s) + "," + y + " q" + 4 * s + "," + 4 * s + " " + 8 * s + ",0" + '" stroke="#1b2a3a" stroke-width="' + 1.5 * s + '" fill="none" stroke-linecap="round"/>'
      : md === "hungrig" ? '<circle cx="' + cx + '" cy="' + (y + s) + '" r="' + 1.8 * s + '" fill="none" stroke="#1b2a3a" stroke-width="' + 1.3 * s + '"/>'
      : '<path d="M' + (cx - 3.5 * s) + "," + (y + s) + " h" + 7 * s + '" stroke="#1b2a3a" stroke-width="' + 1.4 * s + '" stroke-linecap="round"/>';
    return eyes + mouth;
  };
  if (st < 0) { // noch nicht ausgebrütet
    out = '<g class="egg"><ellipse cx="50" cy="64" rx="27" ry="34" fill="hsl(' + hue + ',40%,74%)" opacity=".8"/><ellipse cx="41" cy="50" rx="8" ry="11" fill="#fff" opacity=".45"/><circle class="yolk" cx="50" cy="68" r="10" fill="hsl(' + hue + ',50%,48%)" opacity=".7"/><path d="M33,58 l6,4 l5,-6 l6,6" stroke="#fff" stroke-width="1.4" fill="none" opacity=".4"/></g>';
  } else if (st === 0) {
    out = '<g class="jb"><ellipse cx="50" cy="66" rx="18" ry="22" fill="' + body + '" opacity=".85"/><ellipse cx="44" cy="57" rx="5" ry="8" fill="#fff" opacity=".45"/>' + face(50, 68, .8) + "</g>";
  } else if (st === 1) {
    out = '<g class="jb"><path d="M44,100 C46,80 44,70 46,58 L54,58 C56,70 54,80 56,100 Z" fill="' + deep + '"/><ellipse cx="50" cy="56" rx="13" ry="8" fill="' + body + '"/>' +
      [-10, -4, 4, 10].map(function (dx) { return '<path class="tn" d="M' + (50 + dx) + ",50 q" + (dx / 2) + ",-10 " + dx + ',-16" stroke="' + body + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }).join("") + face(50, 56, .55) + "</g>";
  } else if (st === 2) {
    var lobes = ""; for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; lobes += '<ellipse cx="' + (50 + Math.cos(a) * 15).toFixed(1) + '" cy="' + (60 + Math.sin(a) * 15).toFixed(1) + '" rx="7" ry="4.5" transform="rotate(' + (k * 45) + " " + (50 + Math.cos(a) * 15).toFixed(1) + " " + (60 + Math.sin(a) * 15).toFixed(1) + ')" fill="' + body + '"/>'; }
    out = '<g class="jb">' + lobes + '<circle cx="50" cy="60" r="13" fill="' + body + '"/><circle cx="46" cy="55" r="4" fill="#fff" opacity=".45"/>' + face(50, 60, .75) + "</g>";
  } else {
    var r = st === 3 ? 22 : 30, cy = st === 3 ? 48 : 42, n = Math.max(3, Math.min(8, (f.calls || []).length + 3)), tent = "";
    for (var t = 0; t < n; t++) {
      var x = 50 - r * .8 + (t * (r * 1.6)) / (n - 1), len = st === 3 ? 34 : 48 + (t % 3) * 6;
      tent += '<path class="tn" style="animation-delay:' + (-t * .3) + 's" d="M' + x.toFixed(1) + "," + (cy + 2) + " c" + (t % 2 ? 6 : -6) + "," + len / 3 + " " + (t % 2 ? -6 : 6) + "," + (2 * len / 3) + " 0," + len + '" stroke="' + body + '" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>';
    }
    if (f.exp && st === 4) tent += '<path class="tn" d="M46,' + (cy + 2) + " c-5,14 5,24 -2,38" + '" stroke="' + deep + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><path class="tn" style="animation-delay:-.6s" d="M54,' + (cy + 2) + " c5,14 -5,24 2,38" + '" stroke="' + deep + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>';
    out = '<g class="jb">' + (md === "strahlend" ? '<ellipse cx="50" cy="' + cy + '" rx="' + (r + 10) + '" ry="' + (r * .8 + 8) + '" fill="' + glow + '" opacity=".22"/>' : "") + tent +
      '<path d="M' + (50 - r) + "," + (cy + 2) + " C" + (50 - r) + "," + (cy - r * 1.25) + " " + (50 + r) + "," + (cy - r * 1.25) + " " + (50 + r) + "," + (cy + 2) + " Q" + (50 + r * .5) + "," + (cy - 3) + " 50," + (cy + 3) + " Q" + (50 - r * .5) + "," + (cy - 3) + " " + (50 - r) + "," + (cy + 2) + 'Z" fill="' + body + '" opacity=".92"/>' +
      '<ellipse cx="' + (50 - r * .4) + '" cy="' + (cy - r * .55) + '" rx="' + r * .25 + '" ry="' + r * .16 + '" fill="#fff" opacity=".45"/>' + face(50, cy - r * .3, r / 26) + "</g>";
  }
  // Schwarm komplett (alle Quallen der Datei ausgewachsen): goldener Glanz + Funkeln
  if (st === 4 && window.swarmComplete && swarmComplete(f.file)) out = '<ellipse cx="50" cy="44" rx="44" ry="36" fill="#f3c84b" opacity=".22"/>' + out + '<path class="spark" d="M82,18 l2,6 6,2 -6,2 -2,6 -2,-6 -6,-2 6,-2z M16,30 l1.5,4 4,1.5 -4,1.5 -1.5,4 -1.5,-4 -4,-1.5 4,-1.5z" fill="#ffe27a"/>';
  out = '<g class="bob">' + out + "</g>";
  return '<svg class="jelly ' + (o.anim === false ? "" : "anim") + '" viewBox="0 0 100 120" width="' + size + '" height="' + (size * 1.2) + T('" role="img" aria-label="Qualle ') + esc(f.name) + ", " + (st < 0 ? T("Ei") : STAGES[st]) + '">' + out + "</svg>";
}
G.jellySvg = jellySvg;
