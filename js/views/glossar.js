/* ==========================================================================
   jellyqda drift & play  ·  js/views/glossar.js
   --------------------------------------------------------------------------
   Reiter „Glossar“: alle Begriffe mit Suche.

   Stellt bereit: vGloss
   Braucht:       core/*
   ========================================================================== */
"use strict";

function vGloss() {
  var el = view(T('<div class="stack narrow"><div><h1 style="margin:0;font-size:28px">Glossar</h1><p class="muted" style="margin:2px 0 0">') + C.glossary.length + T(' Begriffe aus Methodik und Code.</p></div><input type="search" id="gq" placeholder="Begriff suchen …" aria-label="Glossar durchsuchen"><div class="panel" id="gl"></div></div>'), "glossar");
  var box = el.querySelector("#gl"), q = el.querySelector("#gq");
  function draw() {
    var t = q.value.toLowerCase();
    box.innerHTML = '<dl class="kv" style="gap:10px 18px">' + C.glossary.slice().sort(function (a, b) { return a[0].localeCompare(b[0], "de"); }).filter(function (g) { return !t || (g[0] + g[1]).toLowerCase().indexOf(t) >= 0; }).map(function (g) { return "<dt><b style='color:var(--ink)'>" + esc(g[0]) + "</b></dt><dd>" + inline(g[1]) + "</dd>"; }).join("") + "</dl>";
  }
  q.oninput = draw; draw();
}
