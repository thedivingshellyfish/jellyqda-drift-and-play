/* ==========================================================================
   jellyqda drift & play  ·  js/views/spielwiese-spiele.js
   --------------------------------------------------------------------------
   Spielwiese → Spiele: Übersicht über alle Lernspiele mit ihrem Stand.
   Die Spiele selbst stehen in js/extras/.

   Stellt bereit: GAME_LIST, vGames
   Braucht:       js/extras/*
   ========================================================================== */
"use strict";

// [Adresse, Name, Beschreibung, Stand als Text]
var GAME_LIST = [
  ["stroemung", "Tägliche Strömung", "Jeden Tag drei neue Fragen. Mehrere Tage hintereinander = Serien-Bonus.", function () { var s = dailyStreak(); return (S.daily || {})[dayKey()] ? "heute geschafft · Serie " + s : s ? "Serie " + s + " · heute noch offen" : "heute noch offen"; }],
  ["reise", "Reise des Klicks", "Begleite ein Daten-Päckchen von der Maus über R bis in die Datenbank und zurück.", function () { return S.journey ? "✓ gereist" : "9 Stationen"; }],
  ["bugjagd", "Bug-Jagd", "In echtem jellyqda-Code steckt ein Fehler. Findest du die Zeile?", function () { return (S.bugs || 0) + " Bugs gefunden"; }],
  ["erklaeren", "Erklär-Werkstatt", "Erkläre eine Funktion in eigenen Worten. Deine Quallen wachsen mit.", function () { var e = S.explain || {}; return Object.keys(e).length + " Funktionen erklärt"; }],
  ["expedition", "Expedition", "Ein ganzes Interview mit jellyqda auswerten: vom Öffnen bis zum Bericht.", function () { var E = S.expedition || {}; return E.done ? "✓ abgeschlossen" : E.step ? "Station " + (E.step + 1) + " von 9" : "9 Stationen"; }],
  ["r-konsole", "R-Konsole", "Echtes R im Browser, mit ein paar echten jellyqda-Funktionen.", function () { return S.rRuns ? S.rRuns + " Mal ausgeführt" : "neu"; }],
  ["brutkasten", "Quallen-Memory", "Paare aus Funktion und Bedeutung finden. Liegt im Brutkasten.", function () { return "Bonus für Babys"; }]
];
function vGames() {
  view('<div class="stack"><div><h1 style="margin:0;font-size:28px">Spiele</h1><p class="muted" style="margin:2px 0 0">Lernspiele rund um jellyqda. Alle geben XP und manche lassen deine Quallen wachsen.</p></div><div class="grid3 games">' +
    GAME_LIST.map(function (g, i) { return '<a class="panel game" href="#' + g[0] + '"><span class="game-ico">' + creatureSvg(["fisch", "kalmar", "laterne", "angler", "fisch", "kalmar", "laterne"][i], 40) + '</span><b>' + esc(g[1]) + '</b><p class="small muted" style="margin:4px 0 8px">' + esc(g[2]) + '</p><span class="pill exp">' + esc(g[3]()) + "</span></a>"; }).join("") + "</div></div>", "spiele");
}
