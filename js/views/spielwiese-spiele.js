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
  ["stroemung", T("Tägliche Strömung"), T("Jeden Tag drei neue Fragen. Mehrere Tage hintereinander = Serien-Bonus."), function () { var s = dailyStreak(); return (S.daily || {})[dayKey()] ? T("heute geschafft · Serie ") + s : s ? T("Serie ") + s + T(" · heute noch offen") : T("heute noch offen"); }],
  ["reise", T("Reise des Klicks"), T("Begleite ein Daten-Päckchen von der Maus über R bis in die Datenbank und zurück."), function () { return S.journey ? T("✓ gereist") : T("9 Stationen"); }],
  ["bugjagd", T("Bug-Jagd"), T("In echtem jellyqda-Code steckt ein Fehler. Findest du die Zeile?"), function () { return (S.bugs || 0) + T(" Bugs gefunden"); }],
  ["erklaeren", T("Erklär-Werkstatt"), T("Erkläre eine Funktion in eigenen Worten. Deine Quallen wachsen mit."), function () { var e = S.explain || {}; return Object.keys(e).length + T(" Funktionen erklärt"); }],
  ["expedition", "Expedition", T("Ein ganzes Interview mit jellyqda auswerten: vom Öffnen bis zum Bericht."), function () { var E = S[EXP_KEY] || {}; return E.done ? T("✓ abgeschlossen") : E.step ? "Station " + (E.step + 1) + T(" von 9") : T("9 Stationen"); }],
  ["r-konsole", T("R-Konsole"), T("Echtes R im Browser, mit ein paar echten jellyqda-Funktionen."), function () { return S.rRuns ? S.rRuns + T(" Mal ausgeführt") : T("neu"); }],
  ["brutkasten", T("Quallen-Memory"), T("Paare aus Funktion und Bedeutung finden. Liegt im Brutkasten."), function () { return T("Bonus für Babys"); }]
];
function vGames() {
  view(T('<div class="stack"><div><h1 style="margin:0;font-size:28px">Spiele</h1><p class="muted" style="margin:2px 0 0">Lernspiele rund um jellyqda. Alle geben XP und manche lassen deine Quallen wachsen.</p></div><div class="grid3 games">') +
    GAME_LIST.map(function (g, i) { return '<a class="panel game" href="#' + g[0] + '"><span class="game-ico">' + creatureSvg(["fisch", "kalmar", "laterne", "angler", "fisch", "kalmar", "laterne"][i], 40) + '</span><b>' + esc(g[1]) + '</b><p class="small muted" style="margin:4px 0 8px">' + esc(g[2]) + '</p><span class="pill exp">' + esc(g[3]()) + "</span></a>"; }).join("") + "</div></div>", "spiele");
}
