/* ==========================================================================
   jellyqda drift & play  ·  js/extras/muscheln.js
   --------------------------------------------------------------------------
   Abzeichen als Muscheln (Idee 7). Jede Muschel hat eine Bedingung, die aus
   dem Spielstand S berechnet wird. Neu verdiente Muscheln werden in S.badges
   gespeichert und mit einer Meldung gefeiert.

   Stellt bereit: BADGES, checkBadges, shellSvg, badgeShelf
   Braucht:       core/03-fortschritt.js (S), games/00-zustand.js (Quallen)
   ========================================================================== */
"use strict";

function nPassed() { return SKILLS.filter(function (s) { return isPassed(s.id); }).length; }
function jellies() { return S.jelly || {}; }
function nGrown() { var j = jellies(); return Object.keys(j).filter(function (k) { return j[k].unlocked; }).length; }
function branchDone() { return C.branches.some(function (b) { return SKILLS.filter(function (s) { return s.branch === b.id; }).every(function (s) { return isPassed(s.id); }); }); }
function streak() { return window.dailyStreak ? dailyStreak() : 0; }

// [id, Name, Beschreibung, Bedingung, Form (0-3), Farbe]
var BADGES = [
  ["erster-skill", T("Erster Tauchgang"), T("Deinen ersten Skill bestanden."), function () { return nPassed() >= 1; }, 0, "#f6bd60"],
  ["fuenf-skills", T("Riff-Entdeckerin"), T("5 Skills bestanden."), function () { return nPassed() >= 5; }, 1, "#f28482"],
  ["zweig", T("Ganzer Korallenast"), T("Einen ganzen Zweig im Skill-Riff bestanden."), branchDone, 2, "#84a59d"],
  ["alle-skills", T("Herrin des Riffs"), T("Alle Skills bestanden."), function () { return nPassed() === SKILLS.length; }, 3, "#ffd166"],
  ["geschluepft", T("Es schlüpft!"), T("Das erste Ei ausgebrütet."), function () { return Object.keys(jellies()).length >= 1; }, 0, "#cdb4db"],
  ["meduse", T("Erste Meduse"), T("Eine Qualle ganz großgezogen."), function () { return nGrown() >= 1; }, 1, "#a2d2ff"],
  ["zehn-medusen", T("Quallen-Schwarm"), T("10 Quallen großgezogen."), function () { return nGrown() >= 10; }, 2, "#bde0fe"],
  ["kopf", T("Aus dem Kopf"), T("Eine Qualle mit Code aus dem Gedächtnis gefüttert."), function () { var j = jellies(); return Object.keys(j).some(function (k) { return (j[k].xp || 0) >= 10; }); }, 3, "#ffafcc"],
  ["labore", T("Laborratte"), T("Alle 9 Labore geschafft."), function () { return Object.keys(S.labs).length >= 9; }, 1, "#90be6d"],
  ["undo", T("Undo-Meisterin"), T("Skill „Undo“ bestanden und das Undo-Labor geschafft."), function () { return isPassed("k-undo") && S.labs.undo; }, 2, "#43aa8b"],
  ["bugs", T("Bug-Jägerin"), T("5 Fehler in der Bug-Jagd gefunden."), function () { return (S.bugs || 0) >= 5; }, 0, "#e76f51"],
  ["stroemung", T("Mit der Strömung"), T("7 Tage hintereinander die tägliche Strömung geschafft."), function () { return streak() >= 7; }, 3, "#4cc9f0"],
  ["erklaeren", T("Gute Erklärerin"), T("5 Funktionen in der Erklär-Werkstatt gut erklärt."), function () { var e = S.explain || {}; return Object.keys(e).filter(function (k) { return e[k] >= 0.6; }).length >= 5; }, 1, "#b8c0ff"],
  ["reise", T("Reise des Klicks"), T("Den Weg eines Klicks von der Maus bis zur Datenbank verfolgt."), function () { return !!S.journey; }, 2, "#ffc8dd"],
  ["expedition", T("Expedition beendet"), T("Ein ganzes Interview mit jellyqda ausgewertet."), function () { return !!((S.expedition && S.expedition.done) || (S.expeditionEn && S.expeditionEn.done)); }, 3, "#f4a261"],
  ["r", T("Erstes R im Browser"), T("In der R-Konsole echten R-Code ausgeführt."), function () { return (S.rRuns || 0) >= 1; }, 0, "#8ecae6"],
  ["dateien", T("Kartografin"), T("20 R-Dateien als verstanden markiert."), function () { return R_FILES.filter(function (f) { return S.files[f.path]; }).length >= 20; }, 1, "#ccd5ae"],
  ["schwarm", T("Goldener Schwarm"), T("Alle Quallen einer R-Datei großgezogen."), function () { return R_FILES.some(function (f) { return window.swarmComplete && swarmComplete(f.path); }); }, 2, "#f3c84b"],
  ["tiefsee", T("Tiefseetaucherin"), T("3000 m Tiefe erreicht."), function () { return depthOf() >= 3000; }, 3, "#3a0ca3"]
];

// Muschel-Formen: Jakobsmuschel, Schnecke, Herzmuschel, Seestern
function shellSvg(form, col, size, got) {
  var f = got ? col : "var(--line2)", st = got ? "rgba(0,0,0,.25)" : "var(--line)";
  var p = [
    '<path d="M24,40 L6,18 Q24,0 42,18 Z" fill="' + f + '" stroke="' + st + '"/><path d="M24,40 L15,12 M24,40 L24,8 M24,40 L33,12" stroke="' + st + '" fill="none"/><rect x="18" y="38" width="12" height="5" rx="2" fill="' + f + '" stroke="' + st + '"/>',
    '<path d="M24,6 C40,6 44,26 30,36 C20,42 8,34 12,24 C15,16 26,18 26,24 C26,28 20,28 20,25" fill="' + f + '" stroke="' + st + '" stroke-width="1.5"/>',
    '<path d="M24,42 C6,32 4,16 14,10 C19,7 23,10 24,14 C25,10 29,7 34,10 C44,16 42,32 24,42 Z" fill="' + f + '" stroke="' + st + '"/><path d="M24,40 V16 M17,36 L14,14 M31,36 L34,14" stroke="' + st + '" fill="none"/>',
    '<path d="M24,4 L29,18 L44,18 L32,27 L37,42 L24,33 L11,42 L16,27 L4,18 L19,18 Z" fill="' + f + '" stroke="' + st + '" stroke-linejoin="round"/>'
  ][form];
  return '<svg viewBox="0 0 48 46" width="' + size + '" height="' + size + '" aria-hidden="true">' + p + "</svg>";
}

// Prüft alle Muscheln; neue werden gespeichert und gefeiert. Wird von save() aufgerufen.
var checkingBadges = false;
function checkBadges() {
  if (checkingBadges) return;
  checkingBadges = true;
  try {
    S.badges = S.badges || {};
    var neu = BADGES.filter(function (b) { return !S.badges[b[0]] && b[3](); });
    neu.forEach(function (b) { S.badges[b[0]] = Date.now(); });
    if (neu.length) {
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
      neu.forEach(function (b, i) { setTimeout(function () { shellToast(b); }, 900 + i * 2600); });
    }
  } finally { checkingBadges = false; }
}
function shellToast(b) {
  var t = document.createElement("div"); t.className = "shelltoast"; t.setAttribute("role", "status");
  t.innerHTML = shellSvg(b[4], b[5], 44, true) + T("<div><b>Neue Muschel: ") + esc(b[1]) + "</b><span>" + esc(b[2]) + "</span></div>";
  document.body.appendChild(t);
  setTimeout(function () { t.classList.add("out"); }, 3600);
  setTimeout(function () { t.remove(); }, 4200);
}

// Regal mit allen Muscheln (für die Startseite)
function badgeShelf() {
  S.badges = S.badges || {};
  var n = BADGES.filter(function (b) { return S.badges[b[0]]; }).length;
  return T('<div class="row" style="justify-content:space-between"><h2 style="margin:0;font-size:19px">Muschelsammlung</h2><span class="small muted">') + n + " / " + BADGES.length + '</span></div><div class="shelf">' +
    BADGES.map(function (b) { var got = !!S.badges[b[0]]; return '<div class="shell' + (got ? " got" : "") + '" tabindex="0" title="' + esc(b[1] + ": " + b[2]) + '">' + shellSvg(b[4], b[5], 40, got) + "<span>" + esc(got ? b[1] : "?") + "</span></div>"; }).join("") + "</div>";
}
