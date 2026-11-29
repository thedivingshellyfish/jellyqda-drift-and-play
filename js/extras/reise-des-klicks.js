/* ==========================================================================
   jellyqda drift & play  ·  js/extras/reise-des-klicks.js
   --------------------------------------------------------------------------
   Reise des Klicks (Idee 1): Ein Daten-Päckchen (eine kleine Qualle) reist
   von der Maus im Browser bis in die Datenbank und zurück auf den Bildschirm.
   An jeder Station siehst du die echte Codezeile und was das Päckchen gerade
   enthält. Mit „Abspielen“ läuft die Reise von allein.

   Stellt bereit: JOURNEY, vJourney
   Braucht:       core/05-markdown.js (embedSrc), games/qualle-svg.js (jellySvg)
   ========================================================================== */
"use strict";

// Jede Station: wo (Browser oder R), Datei + Ankertext, wie viele Zeilen,
// Erklärung in einfacher Sprache und Inhalt des Päckchens an dieser Stelle.
var JOURNEY = [
  { side: "Browser", t: T("Du markierst Text"), file: "inst/app/www/js/02-text-selection.js", anchor: "$(document).on('mouseup'", n: 6, skill: "g-js",
    say: T("Du ziehst mit der Maus über „das Team hat mich getragen“ und lässt los. JavaScript bemerkt das Ereignis `mouseup` (Maustaste losgelassen)."), pack: T("Mausauswahl: „das Team hat mich getragen“") },
  { side: "Browser", t: T("Zeichen zählen"), file: "inst/app/www/js/01-helpers.js", anchor: "function absOffset", n: 8, skill: "p-select",
    say: T("`absOffset` misst, wie viele Zeichen vor dem Anfang und vor dem Ende der Markierung stehen. Es zählt wie R: ein Emoji = 1 Zeichen."), pack: T("vorher: 120 Zeichen, bis zum Ende: 146 Zeichen") },
  { side: "Browser → R", t: T("Ab zu R"), file: "inst/app/www/js/02-text-selection.js", anchor: "Shiny.setInputValue('selection',", n: 3, skill: "g-shiny",
    say: T("JavaScript schickt die Positionen an R. Aus 0-basiert wird 1-basiert (+ 1). In R heißt der Wert jetzt `input$selection`."), pack: "input$selection = {start: 121, end: 146}" },
  { side: "R", t: T("Code angeklickt"), file: "R/app_server_coding.R", anchor: "shiny::observeEvent(input$assign_code", n: 4, skill: "p-server",
    say: T("Du klickst in der Leiste auf den Code „Team“. Im R-Server wartet ein `observeEvent` genau darauf und ruft den Helfer `assign_sel` auf."), pack: T("rv$sel = {start: 121, end: 146} + Code „Team“ (id 4)") },
  { side: "R", t: T("Speichern lassen"), file: "R/app_server.R", anchor: "assign_sel <- function(code_id)", n: 10, skill: "p-server",
    say: T("`assign_sel` nimmt die gemerkte Auswahl und ruft die normale jellyqda-Funktion `qda_code()` auf, dieselbe, die du auch in der Konsole benutzen kannst."), pack: "qda_code(1, 4, start = 121, end = 146)" },
  { side: "R → SQLite", t: T("In die Datenbank"), file: "R/coding.R", anchor: "INSERT INTO codings", n: 4, skill: "k-coding",
    say: T("`qda_code` prüft die Zahlen und schreibt eine neue Zeile in die Tabelle `codings`. Gespeichert werden nur Nummern: Dokument, Code, Start, Ende."), pack: T("codings: id 12 · source 1 · code 4 · 121–146") },
  { side: "SQLite", t: T("Ins Tagebuch"), file: "R/utils.R", anchor: "DBI::dbAppendTable(con, \"events\"", n: 6, skill: "k-audit",
    say: T("`log_event` schreibt die Aktion ins Tagebuch (`events`), mit einem Foto der Zeile davor und danach. Daraus entsteht später „Rückgängig“."), pack: T("events: coding_add · vorher: – · nachher: Zeile 12") },
  { side: "R", t: T("Neu zeichnen"), file: "R/render.R", anchor: ".render_doc_html <- function", n: 8, skill: "a-render",
    say: T("`bump()` erhöht einen Zähler, und Shiny zeichnet das Dokument neu. `.render_doc_html` zerschneidet den Text an jeder Markierung und färbt die Stücke."), pack: T("<mark data-cid=\"12\">das Team hat mich getragen</mark>") },
  { side: "R → Browser", t: T("Zurück im Browser"), file: "inst/app/www/js/10-server-messages.js", anchor: "Shiny.addCustomMessageHandler('jellyqdaHistory'", n: 8, skill: "p-bridge",
    say: T("Das neue HTML ist da: Die Stelle leuchtet in der Farbe von „Team“. Zusätzlich schickt R eine Nachricht, und der Rückgängig-Knopf zeigt jetzt „Coding hinzugefügt“."), pack: T("Bildschirm: markierter Text + Strg+Z bereit") }
];
var journeyStep = 0, journeyTimer = null;
function vJourney() {
  clearInterval(journeyTimer); journeyTimer = null;
  var buddyFn = { id: "reise", name: "reise", file: "R/coding.R", calls: [1, 2, 3, 4], exp: true };
  var el = view(T('<div class="stack"><div><h1 style="margin:0;font-size:28px">Reise des Klicks</h1><p class="muted" style="margin:2px 0 0">Was passiert eigentlich, wenn du in der jellyqda-App Text markierst und auf einen Code klickst? Begleite das Daten-Päckchen durch 9 Stationen.</p></div>') +
    '<section class="journey"><div class="jtrack" id="jt">' + JOURNEY.map(function (s, i) { return '<button type="button" class="jstop side-' + (s.side.indexOf("Browser") === 0 ? "b" : s.side.indexOf("SQLite") >= 0 ? "d" : "r") + '" data-i="' + i + '" style="left:' + (i / (JOURNEY.length - 1) * 100) + '%"><span class="jdot">' + (i + 1) + '</span><span class="jlbl">' + esc(s.t) + "</span></button>"; }).join("") +
    '<div class="jpacket" id="jp">' + jellySvg(buddyFn, { stage: 2, mood: "strahlend", size: 38 }) + "</div></div>" +
    T('<div class="jzones"><span>Browser (JavaScript)</span><span>R-Server (Shiny)</span><span>Datenbank (SQLite)</span></div></section>') +
    '<section class="panel" id="js"></section>' +
    T('<div class="row"><button class="btn" type="button" id="jb">Zurück</button><button class="btn primary" type="button" id="jn">Weiter</button><button class="btn" type="button" id="jplay">▶ Abspielen</button></div></div>'), "spiele");
  var box = el.querySelector("#js");
  function show(i) {
    journeyStep = Math.max(0, Math.min(JOURNEY.length - 1, i));
    var s = JOURNEY[journeyStep];
    el.querySelector("#jp").style.left = (journeyStep / (JOURNEY.length - 1) * 100) + "%";
    el.querySelectorAll(".jstop").forEach(function (b, k) { b.classList.toggle("on", k === journeyStep); b.classList.toggle("past", k < journeyStep); });
    box.innerHTML = '<div class="row" style="justify-content:space-between"><div><div class="eyebrow">Station ' + (journeyStep + 1) + T(" von ") + JOURNEY.length + " · " + esc(s.side) + '</div><h2 style="margin:2px 0 6px;font-size:22px">' + esc(s.t) + '</h2></div><a class="small" href="#skill-' + s.skill + T('">Mehr dazu: ') + esc(SK[s.skill].title) + "</a></div>" +
      '<p style="margin:0 0 10px;font-size:16.5px">' + inline(s.say) + T('</p><div class="jpack"><span class="eyebrow">Im Päckchen</span><code>') + esc(s.pack) + "</code></div>" + embedSrc(s.file, s.anchor, s.n);
    el.querySelector("#jb").disabled = journeyStep === 0;
    el.querySelector("#jn").textContent = journeyStep === JOURNEY.length - 1 ? T("Reise beendet ✓") : T("Weiter");
    if (journeyStep === JOURNEY.length - 1 && !S.journey) { S.journey = Date.now(); S.train = (S.train || 0) + 20; save(); toast(T("+20 XP · Reise des Klicks")); }
  }
  el.querySelector("#jb").onclick = function () { stop(); show(journeyStep - 1); };
  el.querySelector("#jn").onclick = function () { stop(); show(journeyStep + 1); };
  el.querySelectorAll(".jstop").forEach(function (b) { b.onclick = function () { stop(); show(+b.dataset.i); }; });
  var play = el.querySelector("#jplay");
  function stop() { clearInterval(journeyTimer); journeyTimer = null; play.textContent = T("▶ Abspielen"); }
  play.onclick = function () {
    if (journeyTimer) return stop();
    if (journeyStep === JOURNEY.length - 1) show(0);
    play.textContent = T("⏸ Anhalten");
    journeyTimer = setInterval(function () { if (!document.body.contains(play)) return stop(); if (journeyStep >= JOURNEY.length - 1) return stop(); show(journeyStep + 1); }, 6000);
  };
  show(journeyStep);
}
