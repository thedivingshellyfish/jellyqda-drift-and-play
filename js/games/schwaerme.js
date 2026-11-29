/* ==========================================================================
   jellyqda drift & play  ·  js/games/schwaerme.js
   --------------------------------------------------------------------------
   Quallen-Schwärme (Idee 5): Die Funktionen einer R-Datei arbeiten eng
   zusammen und rufen sich oft gegenseitig auf. Sie bilden einen Schwarm.
   Sind alle Quallen eines Schwarms ausgewachsen, leuchten sie golden.

   Stellt bereit: swarmOf, swarmComplete, swarmsHtml
   Braucht:       games/00-zustand.js (J), core/02-index.js (FNS)
   ========================================================================== */
"use strict";

function swarmOf(file) { return FNS.filter(function (f) { return f.kind === "R" && f.file === file; }); }
function swarmComplete(file) {
  var fs = swarmOf(file);
  return fs.length > 0 && fs.every(function (f) { var j = J(f.id); return j && j.unlocked; });
}
// Übersicht für das Aquarium: alle Schwärme, in denen schon mindestens ein Ei geschlüpft ist
function swarmsHtml() {
  var files = {}; Object.keys(S.jelly || {}).forEach(function (id) { var f = ID_FN[id]; if (f) files[f.file] = 1; });
  var list = Object.keys(files).map(function (p) {
    var fs = swarmOf(p), grown = fs.filter(function (f) { var j = J(f.id); return j && j.unlocked; }).length;
    return { p: p, n: fs.length, grown: grown, done: grown === fs.length };
  }).sort(function (a, b) { return (b.grown / b.n) - (a.grown / a.n); });
  if (!list.length) return "";
  return T('<section class="panel"><div class="row" style="justify-content:space-between"><h2 style="margin:0;font-size:19px">Schwärme</h2><span class="small muted">Alle Quallen einer Datei groß = goldener Schwarm</span></div><div class="swarms">') +
    list.map(function (s) {
      return '<a class="swarm' + (s.done ? " done" : "") + '" href="#datei-' + FILE_SLUG[s.p] + '"><b>' + esc(s.p.replace("R/", "")) + '</b><span class="small muted">' + s.grown + " / " + s.n + (s.done ? T(" · leuchtet ✦") : "") + '</span><div class="meter" style="height:5px"><i style="width:' + (s.grown / s.n * 100) + "%;background:" + (s.done ? "#f3c84b" : "var(--accent)") + '"></i></div></a>';
    }).join("") + "</div></section>";
}
