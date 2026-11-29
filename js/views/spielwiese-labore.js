/* ==========================================================================
   jellyqda drift & play  ·  js/views/spielwiese-labore.js
   --------------------------------------------------------------------------
   Spielwiese → Labore: Übersicht und Rahmen eines Labors (die Labore selbst: js/labs/).

   Stellt bereit: LAB_LIST, vLabs, vLab
   Braucht:       core/*, labs/*
   ========================================================================== */
"use strict";

var LAB_LIST = [
  ["git", T("Git-Simulator"), T("Commits, Branches und Merges in einem kleinen Terminal mit Verlaufsgrafik."), "g-git"],
  ["sql", T("SQL-Labor"), T("Eine echte SQLite-Datenbank mit dem jellyqda-Schema im Browser."), "g-sql"],
  ["regex", T("Regex-Labor"), T("Das Sprecher-Muster aus segments.R an einem Transkript testen."), "g-regex"],
  ["js", T("JS-Konsole"), T("JavaScript ausführen, mit den Helfern jqCpLen und jqF aus jellyqda."), "g-js"],
  ["css", T("CSS-Labor"), T("Ein kleines jellyqda-Dokument live gestalten."), "g-web"],
  ["offset", T("Offset-Labor"), T("Text markieren, Offsets sehen, Codings mit Überlappung rendern."), "k-coding"],
  ["undo", T("Undo-Labor"), T("Schnappschuss-Undo zum Anfassen: Events, Stapel, Wiederherstellen."), "k-undo"],
  ["query", T("Abfrage-Labor"), T("UND, ODER, NICHT über eine Matrix aus Segmenten und Codes."), "a-query"],
  ["kappa", T("Kappa-Labor"), T("Zwei Codierende, eine Vierfeldertafel, Kappa und Alpha."), "t-ic"]
];
function vLabs() {
  view(T('<div class="stack"><div><h1 style="margin:0;font-size:28px">Labore</h1><p class="muted" style="margin:2px 0 0">Ausprobieren statt nur lesen. Jedes Labor gibt einmalig 15 XP, sobald du die Aufgabe darin geschafft hast.</p></div><div class="grid3">') +
    LAB_LIST.map(function (l) { return '<a class="panel" href="#labor-' + l[0] + '" style="text-decoration:none;color:var(--ink)"><div class="row" style="justify-content:space-between"><b style="font-family:var(--f-display);font-size:18px">' + esc(l[1]) + "</b>" + (S.labs[l[0]] ? '<span class="pill ok">✓</span>' : "") + '</div><p class="small muted" style="margin:6px 0 0">' + esc(l[2]) + "</p></a>"; }).join("") + "</div></div>", "labore");
}
function vLab(id) {
  var l = LAB_LIST.filter(function (x) { return x[0] === id; })[0]; if (!l) return vLabs();
  var el = view(T('<div class="stack"><div><a href="#labore" class="small">← Labore</a><h1 style="margin:4px 0 0;font-size:28px">') + esc(l[1]) + '</h1><p class="muted" style="margin:2px 0 0">' + esc(l[2]) + T(' Gehört zum Skill <a href="#skill-') + l[3] + '">' + esc(SK[l[3]].title) + '</a>.</p></div><div id="labhost"></div></div>', "labore");
  if (window.JQLABS && JQLABS[id]) JQLABS[id](el.querySelector("#labhost"));
}
