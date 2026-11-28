/* ==========================================================================
   jellyqda drift & play  ·  js/views/code-atlas-tests.js
   --------------------------------------------------------------------------
   Code-Atlas → Tests: alle testthat-Dateien mit ihren Prüfungen.

   Stellt bereit: vTests
   Braucht:       core/*
   ========================================================================== */
"use strict";

function vTests() {
  var T = D.tests, keys = Object.keys(T).sort(), n = keys.reduce(function (a, k) { return a + T[k].n; }, 0);
  var el = view(
    '<div class="stack"><div><h1 style="margin:0;font-size:28px">Tests</h1><p class="muted" style="margin:2px 0 0">' + keys.length + " Testdateien mit " + n + ' test_that()-Blöcken. Die Tests sind die beste Dokumentation dafür, wie sich eine Funktion verhalten <em>muss</em>.</p></div>' +
    '<input type="search" id="tq" placeholder="Test oder Funktion suchen …" aria-label="Tests durchsuchen"><div id="tl" class="grid2"></div></div>', "tests");
  var box = el.querySelector("#tl"), q = el.querySelector("#tq");
  function draw() {
    var t = q.value.toLowerCase();
    box.innerHTML = keys.filter(function (k) { return !t || k.indexOf(t) >= 0 || T[k].names.join(" ").toLowerCase().indexOf(t) >= 0 || T[k].uses.join(" ").indexOf(t) >= 0; }).map(function (k) {
      var x = T[k];
      return '<section class="panel stack" style="gap:8px"><div class="row" style="justify-content:space-between"><a href="#datei-' + FILE_SLUG[k] + '" style="font-weight:700">' + esc(base(k)) + '</a><span class="pill int">' + x.n + " Tests</span></div>" +
        '<div class="chips">' + x.uses.slice(0, 8).map(function (u) { var f = FN_R[u]; return f ? '<a class="chip mono" href="#fn-' + f.id + '">' + esc(u) + "</a>" : ""; }).join("") + "</div>" +
        "<details><summary class='small'>Was geprüft wird</summary><ul class='small' style='margin:6px 0 0;padding-left:18px'>" + x.names.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></details></section>";
    }).join("");
  }
  q.oninput = draw; draw();
}
