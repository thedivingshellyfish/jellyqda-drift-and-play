/* ==========================================================================
   jellyqda drift & play  ·  js/views/code-atlas-bruecke.js
   --------------------------------------------------------------------------
   Code-Atlas → JS↔R-Brücke: welche Inputs und Nachrichten zwischen Browser und R fließen.

   Stellt bereit: vBridge, locs
   Braucht:       core/*
   ========================================================================== */
"use strict";

function locs(arr) { return arr.map(function (x) { return '<a class="chip mono" href="#datei-' + FILE_SLUG[x[0]] + "-L" + x[1] + '">' + esc(base(x[0])) + ":" + x[1] + "</a>"; }).join(" "); }
function vBridge() {
  var I = D.bridge.inputs, M = D.bridge.messages;
  var fromJs = Object.keys(I).filter(function (k) { return I[k].js.length; }).sort();
  var other = Object.keys(I).filter(function (k) { return !I[k].js.length; }).sort();
  view(
    T('<div class="stack"><div><h1 style="margin:0;font-size:28px">JS↔R-Brücke</h1><p class="muted" style="margin:2px 0 0">Wie Browser und R-Server miteinander reden. Alle Einträge stammen automatisch aus dem Code.</p></div>') +
    T('<section class="panel stack"><h2 style="margin:0;font-size:18px">Der Datenfluss</h2><div class="flow">') +
      T('<a href="#skill-p-select"><b>1 · Browser-JS</b><span class="small muted">inst/app/www/js: Auswahl messen, Klicks, Kürzel</span></a>') +
      T('<a href="#skill-g-shiny"><b>2 · Shiny-Input</b><span class="small muted">Shiny.setInputValue → input$name</span></a>') +
      '<a href="#skill-p-server"><b>3 · observeEvent</b><span class="small muted">R/app_server_*.R</span></a>' +
      '<a href="#skill-k-coding"><b>4 · qda_*-API</b><span class="small muted">R/coding.R, codes.R, memos.R …</span></a>' +
      T('<a href="#skill-k-schema"><b>5 · SQLite</b><span class="small muted">INSERT + log_event mit Schnappschuss</span></a>') +
      '<a href="#skill-a-render"><b>6 · renderUI</b><span class="small muted">bump() → .render_doc_html()</span></a>' +
      T('<a href="#skill-p-bridge"><b>7 · Custom Message</b><span class="small muted">sendCustomMessage → Handler in JS</span></a>') +
    "</div></section>" +
    '<section class="panel"><h2 style="margin:0 0 4px;font-size:18px">Server → Browser: Custom Messages (' + Object.keys(M).length + T(')</h2><div class="scroll-x"><table class="t"><thead><tr><th>Nachricht</th><th>gesendet in R</th><th>Handler in JS</th></tr></thead><tbody>') +
      Object.keys(M).sort().map(function (k) { return "<tr><td><code>" + esc(k) + "</code></td><td>" + locs(M[k].r) + "</td><td>" + locs(M[k].js) + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
    T('<section class="panel"><h2 style="margin:0 0 4px;font-size:18px">Browser → Server: Inputs aus JavaScript (') + fromJs.length + T(')</h2><p class="small muted" style="margin:0 0 8px">JS setzt den Wert mit Shiny.setInputValue, R liest ihn als input$name.</p><div class="scroll-x"><table class="t"><thead><tr><th>input$…</th><th>gesetzt in JS</th><th>gelesen in R</th></tr></thead><tbody>') +
      fromJs.map(function (k) { return "<tr><td><code>" + esc(k) + "</code></td><td>" + locs(I[k].js) + "</td><td>" + (locs(I[k].r) || '<span class="muted small">–</span>') + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
    T('<section class="panel"><details><summary>Weitere Inputs aus Shiny-Bedienelementen (') + other.length + T(")</summary><p class='small muted'>Diese Inputs entstehen durch Shiny-Widgets im UI (Buttons, Textfelder, Dateiauswahl), nicht durch eigenes JavaScript.</p><div class='scroll-x'><table class='t'><thead><tr><th>input$…</th><th>gelesen in R</th></tr></thead><tbody>") +
      other.map(function (k) { return "<tr><td><code>" + esc(k) + "</code></td><td>" + locs(I[k].r.slice(0, 4)) + "</td></tr>"; }).join("") + "</tbody></table></div></details></section></div>", "bruecke");
}
