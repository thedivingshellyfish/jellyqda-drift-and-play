/* ==========================================================================
   jellyqda drift & play  ·  js/extras/tiefe.js
   --------------------------------------------------------------------------
   Tiefenmeter (Idee 8): Statt nur XP zu sammeln, tauchst du tiefer.
   Jede Tiefenzone hat eigene Wesen, die in der Begleit-Qualle-Szene auf der
   Startseite auftauchen. Ganz unten wartet der Anglerfisch beim Boss-Skill.

   Stellt bereit: depthOf, ZONES, zoneOf, creatureSvg, depthGauge, buddyCreatures
   Braucht:       core/03-fortschritt.js (xp)
   ========================================================================== */
"use strict";

// 1 XP = 1,4 Meter. So liegt die Tiefsee (ab 3000 m) am Ende des Lernwegs.
function depthOf(x) { return Math.round((x == null ? xp() : x) * 1.4); }

var ZONES = [
  { from: 0,    name: T("Sonnenzone"),       wesen: "fisch",   label: T("ein Fischschwarm"),  col: "#7fd6e8" },
  { from: 200,  name: T("Dämmerzone"),       wesen: "kalmar",  label: T("ein Kalmar"),        col: "#2a7fb0" },
  { from: 1000, name: T("Mitternachtszone"), wesen: "laterne", label: T("ein Laternenfisch"), col: "#123a66" },
  { from: 3000, name: T("Tiefsee"),          wesen: "angler",  label: T("der Anglerfisch"),   col: "#060f22" }
];
function zoneOf(d) { var z = 0; ZONES.forEach(function (Z, i) { if (d >= Z.from) z = i; }); return z; }

// Einfache Wesen als SVG (Farben fest, sie leben immer im Wasser)
function creatureSvg(kind, size) {
  size = size || 40;
  var s = {
    fisch: '<g fill="#ffd166"><path d="M6,20 q14,-12 28,0 q-14,12 -28,0z"/><path d="M34,20 l8,-7 v14z"/></g><circle cx="13" cy="18" r="1.8" fill="#123"/>',
    kalmar: '<g fill="#f28482"><path d="M20,4 q10,8 6,22 h-12 q-4,-14 6,-22z"/><path d="M15,26 q-2,8 -5,12 M19,26 q0,8 -1,13 M23,26 q2,8 4,12 M26,26 q3,7 7,10" stroke="#f28482" stroke-width="2" fill="none" stroke-linecap="round"/></g><circle cx="18" cy="16" r="1.6" fill="#123"/><circle cx="23" cy="16" r="1.6" fill="#123"/>',
    laterne: '<g><path d="M6,22 q14,-12 26,0 q-12,12 -26,0z" fill="#3d5a80"/><path d="M32,22 l8,-6 v12z" fill="#3d5a80"/><circle cx="12" cy="20" r="1.8" fill="#fff"/>' +
      [10, 15, 20, 25].map(function (x) { return '<circle cx="' + x + '" cy="25" r="1.3" fill="#9bf6ff"/>'; }).join("") + "</g>",
    angler: '<g><path d="M4,24 q16,-18 34,-2 q-4,14 -20,14 q-10,0 -14,-12z" fill="#2b2d42"/><path d="M38,22 l8,-8 v18z" fill="#2b2d42"/>' +
      '<path d="M10,13 q2,-10 10,-8" stroke="#8d99ae" stroke-width="1.6" fill="none"/><circle class="lure" cx="20" cy="5" r="3" fill="#f9f871"/>' +
      '<circle cx="12" cy="20" r="2.4" fill="#f9f871"/><path d="M6,28 l3,-3 l2,3 l2,-3 l2,3 l2,-3 l2,3" stroke="#edf2f4" stroke-width="1.2" fill="none"/></g>'
  }[kind];
  return '<svg class="wesen wesen-' + kind + '" viewBox="0 0 48 40" width="' + size + '" height="' + (size * 40 / 48) + '" aria-hidden="true">' + s + "</svg>";
}

// Wesen für die Szene der Begleit-Qualle (alle bereits erreichten Zonen)
function buddyCreatures(d) {
  var z = zoneOf(d), out = "";
  for (var i = 0; i <= z; i++) {
    out += '<div class="wesen-swim w' + i + '" style="animation-delay:-' + (i * 3) + 's">' + creatureSvg(ZONES[i].wesen, i === 3 ? 46 : 30) + "</div>";
  }
  return out;
}

// Tiefenmesser für die Startseite: Zonen nebeneinander, Markierung bei der aktuellen Tiefe
function depthGauge(d) {
  var z = zoneOf(d), max = 4000;
  // gestauchte Skala, damit die oberen Zonen nicht winzig sind
  var pos = function (m) { return Math.min(100, Math.sqrt(Math.min(m, max) / max) * 100); };
  var bands = ZONES.map(function (Z, i) {
    var a = pos(Z.from), b = i + 1 < ZONES.length ? pos(ZONES[i + 1].from) : 100;
    return '<div class="dz' + (i <= z ? " reached" : "") + '" style="left:' + a + "%;width:" + (b - a) + "%;background:" + Z.col + '" title="' + esc(Z.name + T(" ab ") + Z.from + " m") + '"><span>' + esc(Z.name) + "</span></div>";
  }).join("");
  var next = ZONES[z + 1];
  return '<div class="gauge"><div class="gauge-bar">' + bands + '<div class="gauge-mark" style="left:' + pos(d) + '%"><b>' + d + " m</b></div></div>" +
    T('<p class="small muted" style="margin:10px 0 0">Du bist in der <b>') + esc(ZONES[z].name) + T("</b>. Hier lebt ") + esc(ZONES[z].label) + "." + (next ? T(" Noch ") + (next.from - d) + T(" m bis zur ") + esc(next.name) + " (" + esc(next.label) + ")." : T(" Tiefer geht es nicht. Der Anglerfisch leuchtet für dich.")) + "</p></div>";
}
