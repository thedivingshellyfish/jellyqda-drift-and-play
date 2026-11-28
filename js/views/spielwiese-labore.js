/* ==========================================================================
   jellyqda drift & play  ·  js/views/spielwiese-labore.js
   --------------------------------------------------------------------------
   Spielwiese → Labore: Übersicht und Rahmen eines Labors (die Labore selbst: js/labs/).

   Stellt bereit: LAB_LIST, vLabs, vLab
   Braucht:       core/*, labs/*
   ========================================================================== */
"use strict";

var LAB_LIST = [
  ["git", "Git-Simulator", "Commits, Branches und Merges in einem kleinen Terminal mit Verlaufsgrafik.", "g-git"],
  ["sql", "SQL-Labor", "Eine echte SQLite-Datenbank mit dem jellyqda-Schema im Browser.", "g-sql"],
  ["regex", "Regex-Labor", "Das Sprecher-Muster aus segments.R an einem Transkript testen.", "g-regex"],
  ["js", "JS-Konsole", "JavaScript ausführen, mit den Helfern jqCpLen und jqF aus jellyqda.", "g-js"],
  ["css", "CSS-Labor", "Ein kleines jellyqda-Dokument live gestalten.", "g-web"],
  ["offset", "Offset-Labor", "Text markieren, Offsets sehen, Codings mit Überlappung rendern.", "k-coding"],
  ["undo", "Undo-Labor", "Schnappschuss-Undo zum Anfassen: Events, Stapel, Wiederherstellen.", "k-undo"],
  ["query", "Abfrage-Labor", "UND, ODER, NICHT über eine Matrix aus Segmenten und Codes.", "a-query"],
  ["kappa", "Kappa-Labor", "Zwei Codierende, eine Vierfeldertafel, Kappa und Alpha.", "t-ic"]
];
function vLabs() {
  view('<div class="stack"><div><h1 style="margin:0;font-size:28px">Labore</h1><p class="muted" style="margin:2px 0 0">Ausprobieren statt nur lesen. Jedes Labor gibt einmalig 15 XP, sobald du die Aufgabe darin geschafft hast.</p></div><div class="grid3">' +
    LAB_LIST.map(function (l) { return '<a class="panel" href="#labor-' + l[0] + '" style="text-decoration:none;color:var(--ink)"><div class="row" style="justify-content:space-between"><b style="font-family:var(--f-display);font-size:18px">' + esc(l[1]) + "</b>" + (S.labs[l[0]] ? '<span class="pill ok">✓</span>' : "") + '</div><p class="small muted" style="margin:6px 0 0">' + esc(l[2]) + "</p></a>"; }).join("") + "</div></div>", "labore");
}
function vLab(id) {
  var l = LAB_LIST.filter(function (x) { return x[0] === id; })[0]; if (!l) return vLabs();
  var el = view('<div class="stack"><div><a href="#labore" class="small">← Labore</a><h1 style="margin:4px 0 0;font-size:28px">' + esc(l[1]) + '</h1><p class="muted" style="margin:2px 0 0">' + esc(l[2]) + ' Gehört zum Skill <a href="#skill-' + l[3] + '">' + esc(SK[l[3]].title) + '</a>.</p></div><div id="labhost"></div></div>', "labore");
  if (window.JQLABS && JQLABS[id]) JQLABS[id](el.querySelector("#labhost"));
}
