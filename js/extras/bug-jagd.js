/* ==========================================================================
   jellyqda drift & play  ·  js/extras/bug-jagd.js
   --------------------------------------------------------------------------
   Bug-Jagd (Idee 3): Ein echter Ausschnitt aus jellyqda, in den ein kleiner
   Fehler eingebaut wurde. Tippe die Zeile an, in der er steckt. Danach siehst
   du Original und Fehler nebeneinander und warum das ein Problem wäre.

   Die Fehler werden zur Laufzeit in den echten Quelltext (data/jq-data.js)
   eingebaut. Findet sich die Originalzeile nicht mehr (neue jellyqda-Version),
   wird der Fall einfach übersprungen.

   Stellt bereit: BUGS, vBugHunt
   Braucht:       core/* (codeBlock, srcLines, inline), S.bugs
   ========================================================================== */
"use strict";

// file: Datei, find: Originaltext (genau so im Code), bug: der eingebaute Fehler,
// why: Erklärung in einfacher Sprache, skill: passende Lektion
var BUGS = [
  { file: "R/utils.R", find: "as.integer(sum(reach[last] - s[first] + 1))", bug: "as.integer(sum(reach[last] - s[first]))", skill: "a-stats",
    why: T("Start und Ende gehören beide dazu. Von Zeichen 5 bis 9 sind es 9 − 5 **+ 1** = 5 Zeichen. Ohne das „+ 1“ fehlt in jedem Block ein Zeichen, und die Statistik zeigt zu wenig Prozent.") },
  { file: "R/coding.R", find: "start < 1L || end > n || start > end", bug: "start < 1L || end >= n || start > end", skill: "k-coding",
    why: T("Das letzte Zeichen eines Textes hat die Nummer n. Mit `end >= n` könnte man nie bis zum letzten Zeichen markieren, obwohl das erlaubt ist.") },
  { file: "inst/app/www/js/01-helpers.js", find: "return jqCpLen(r.toString());", bug: "return r.toString().length;", skill: "g-js",
    why: T("JavaScripts `.length` zählt ein Emoji als 2 Zeichen, R als 1. Steht ein Emoji vor der Markierung, würde jedes Coding um eine Stelle verrutschen. Darum gibt es `jqCpLen`.") },
  { file: "inst/app/www/js/02-text-selection.js", find: "{start: s0 + 1, end: e0", bug: "{start: s0, end: e0", skill: "p-select",
    why: T("JavaScript zählt ab 0, jellyqda ab 1. Ohne „+ 1“ würde jedes Coding ein Zeichen zu früh beginnen.") },
  { file: "R/open.R", find: 'DBI::dbExecute(con, "PRAGMA foreign_keys = ON")', bug: 'DBI::dbExecute(con, "PRAGMA foreign_keys = OFF")', skill: "g-sql",
    why: T("Ohne eingeschaltete Fremdschlüssel ignoriert SQLite `ON DELETE CASCADE`. Löscht man einen Code, blieben seine Codings als Waisen in der Datenbank.") },
  { file: "R/intercoder_stats.R", find: "(po - pe) / (1 - pe)", bug: "(po - pe) / (1 + pe)", skill: "t-ic",
    why: T("Cohens Kappa teilt durch (1 − pₑ): den Teil, der über den Zufall hinaus überhaupt möglich ist. Mit „+“ wären alle Kappa-Werte zu klein.") },
  { file: "R/history.R", find: 'if (a == "undo") { undo <- setdiff(undo, id); redo <- c(redo, id) }', bug: 'if (a == "undo") { undo <- setdiff(undo, id); undo <- c(undo, id) }', skill: "k-undo",
    why: T("Ein rückgängig gemachtes Event muss auf den **Redo**-Stapel wandern. So landet es wieder auf dem Undo-Stapel, und Wiederholen hätte nichts zu tun.") },
  { file: "R/utils.R", find: "`%||%` <- function(a, b) if (is.null(a)) b else a", bug: "`%||%` <- function(a, b) if (is.null(a)) a else b", skill: "g-r3",
    why: T("`a %||% b` soll „a, und nur wenn a leer ist, b“ liefern. Vertauscht kommt bei leerem a wieder NULL heraus, und bei vorhandenem a der Ersatzwert.") },
  { file: "R/schema.R", find: "ON codes(label, IFNULL(parent_id, 0))", bug: "ON codes(label, parent_id)", skill: "k-schema",
    why: T("In SQL ist NULL nie gleich NULL. Ohne `IFNULL(parent_id, 0)` wären beliebig viele Hauptcodes mit demselben Namen erlaubt.") },
  { file: "R/segments.R", find: "\\\\p{L}[\\\\p{L}\\\\p{N}_-]{0,24}:([ \\t]|$)", bug: "\\\\p{L}[\\\\p{L}\\\\p{N} _-]{0,24}:([ \\t]|$)", skill: "g-regex",
    why: T("Im Original darf das Sprecherkürzel **kein Leerzeichen** enthalten. Mit Leerzeichen würde auch „Er sagte: …“ als neuer Sprecher erkannt.") },
  { file: "R/export_qdpx.R", find: "as.integer(x) - 1L - bom", bug: "as.integer(x) - bom", skill: "t-export",
    why: T("REFI-QDA zählt ab 0, jellyqda ab 1. Ohne „− 1“ wären alle Markierungen in MAXQDA oder NVivo um ein Zeichen verschoben.") }
];
// Passender Ausschnitt: 3 Zeilen vor und 3 nach der Fehlerzeile
function bugCase(b) {
  var L = srcLines(b.file); if (!L) return null;
  var i = L.findIndex(function (l) { return l.indexOf(b.find) >= 0; }); if (i < 0) return null;
  var from = Math.max(0, i - 3), to = Math.min(L.length, i + 4);
  var lines = L.slice(from, to).map(function (l, k) { return from + k === i ? l.replace(b.find, b.bug) : l; });
  return { b: b, lines: lines, bad: i - from, start: from + 1, orig: L[i], buggy: L[i].replace(b.find, b.bug) };
}
var bugQueue = [];
function vBugHunt() {
  S.bugSeen = S.bugSeen || {};
  if (!bugQueue.length) bugQueue = shuffle(BUGS.map(bugCase).filter(Boolean));
  var c = bugQueue.shift(), tries = 0;
  var el = view(T('<div class="stack narrow"><div><h1 style="margin:0;font-size:28px">Bug-Jagd</h1><p class="muted" style="margin:2px 0 0">In diesem echten Ausschnitt aus jellyqda steckt <b>ein</b> eingebauter Fehler. Tippe auf die Zeile, in der er steckt. Gefunden beim ersten Versuch: 10 XP, später: 3 XP. Bisher gefunden: ') + (S.bugs || 0) + "</p></div>" +
    '<section class="panel"><div class="row" style="justify-content:space-between"><b><code>' + esc(c.b.file) + '</code></b><a class="small" href="#skill-' + c.b.skill + T('">Passender Skill: ') + esc(SK[c.b.skill].title) + '</a></div><div id="bl" class="buglines" style="margin-top:10px"></div><div id="bf"></div></section></div>', "spiele");
  var lang = langOf(c.b.file), html = highlightLines(c.lines.join("\n"), lang, false)
    .map(function (l) { return l.replace(/ xw" data-x="[^"]*"/g, '"'); });   // hier keine Erklär-Fenster: Tippen wählt die Zeile
  var bl = el.querySelector("#bl");
  bl.innerHTML = html.map(function (h, k) { return '<button type="button" class="bugline" data-k="' + k + '"><span class="n">' + (c.start + k) + '</span><code>' + (h || " ") + "</code></button>"; }).join("");
  bl.querySelectorAll(".bugline").forEach(function (b) {
    b.onclick = function () {
      var k = +b.dataset.k; tries++;
      if (k !== c.bad) { b.classList.add("wrong"); b.disabled = true; if (tries < 3) return; }
      bl.querySelectorAll(".bugline").forEach(function (x) { x.disabled = true; });
      bl.querySelector('[data-k="' + c.bad + '"]').classList.add("right");
      var found = k === c.bad, pts = found ? (tries === 1 ? 10 : 3) : 0;
      if (found) { S.bugs = (S.bugs || 0) + 1; S.train = (S.train || 0) + pts; save(); }
      el.querySelector("#bf").innerHTML = '<div class="why" style="margin-top:12px"><b class="check ' + (found ? "ok" : "no") + '">' + (found ? T("Gefunden! +") + pts + " XP" : T("Hier steckte er:")) + "</b> " + inline(c.b.why) + "</div>" +
        '<div class="eyebrow" style="margin-top:10px">Original</div>' + codeBlock({ code: c.orig.trim(), lang: lang, nums: false }) + T('<div class="eyebrow">Mit Fehler</div>') + codeBlock({ code: c.buggy.trim(), lang: lang, nums: false }) +
        T('<div class="row"><button class="btn primary" type="button" id="bn">Nächster Bug</button><a class="btn" href="#datei-') + FILE_SLUG[c.b.file] + T('">Ganze Datei ansehen</a></div>');
      el.querySelector("#bn").onclick = vBugHunt;
    };
  });
}
