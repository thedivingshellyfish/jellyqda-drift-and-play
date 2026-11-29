/* ==========================================================================
   jellyqda drift & play  ·  js/labs/css.js
   --------------------------------------------------------------------------
   CSS-Labor: ein Mini-Dokument im Shadow DOM live gestalten und sehen,
   dass ::before-Inhalte den Text nicht verändern.

   Stellt bereit: JQLABS.css, CSS_BASE, CSS_PRESETS
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

var CSS_BASE = "#doc {\n  font: 16px/1.85 system-ui, sans-serif;\n  padding: 16px 18px;\n  background: #ffffff;\n  color: #1d2a35;\n}\n.seg {\n  position: relative;\n  padding-left: 58px;\n  margin-bottom: 10px;\n}\n/* Segmentnummer: nur CSS, kein Text im Dokument */\n.seg::before {\n  content: \"Seg \" attr(data-seg);\n  position: absolute; left: 0; top: .3em;\n  font-size: 11px; color: #64727f;\n  border: 1px solid #c3ccd3; border-radius: 4px; padding: 0 4px;\n}\nmark { border-radius: 3px; padding: 0 1px; color: inherit; }\nmark.c1 { background: rgba(230, 159, 0, .35); }   /* Motivation */\nmark.c2 { background: rgba(86, 180, 233, .35); }  /* Team */\n/* Überlappung: grau mit Streifen, Nummer per ::before */\nmark.ovl { background: #e8e8e8; box-shadow: inset 0 -3px 0 #E69F00; }\nmark.ovl::before {\n  content: attr(data-n);\n  font-size: 10px; vertical-align: super; color: #b3261e;\n}";
var CSS_PRESETS = [
  [T("Ausgangszustand"), CSS_BASE],
  ["Dark Mode", CSS_BASE + "\n\n/* Dark Mode */\n#doc { background: #111c22; color: #e2eaee; }\n.seg::before { color: #8b9ea8; border-color: #2d414b; }\nmark.ovl { background: #2a3a42; }"],
  [T("Segmentnummern weg"), CSS_BASE + "\n\n.seg::before { display: none; }\n.seg { padding-left: 0; }"],
  [T("Codes als Unterstreichung"), CSS_BASE + "\n\nmark.c1 { background: none; border-bottom: 3px solid #E69F00; }\nmark.c2 { background: none; border-bottom: 3px solid #56B4E9; }"]
];
var CSS_DOC = T('<div id="doc"><div class="seg" data-seg="1">I: Wie kam es zu deiner Entscheidung für die Pflege?</div><div class="seg" data-seg="2">B: <mark class="c1">Ich wollte schon immer mit Menschen arbeiten, </mark><mark class="ovl" data-n="1">und das Team</mark><mark class="c2"> hat mich getragen.</mark></div><div class="seg" data-seg="3">I: Und heute?</div></div>');
LABS.css = function (host) {
  host.innerHTML = T('<div class="lab"><h3>CSS-Labor</h3><p class="hint">Gestalte einen kleinen Dokument-Browser wie in jellyqda. Die Vorschau ist vom Rest der Seite abgeschirmt (Shadow DOM). Unten siehst du, ob der Text des Dokuments gleich bleibt.</p>') +
    '<div class="chips" id="cp">' + CSS_PRESETS.map(function (p, i) { return '<button type="button" class="chip" data-i="' + i + '">' + esc(p[0]) + "</button>"; }).join("") + "</div>" +
    '<div class="labsplit" style="margin-top:10px"><textarea id="cc" rows="18" spellcheck="false" aria-label="CSS">' + esc(CSS_BASE) + '</textarea><div class="stack" style="gap:10px"><div class="preview-host" id="cv"></div><div class="small" id="ci"></div></div></div></div>';
  var hostEl = host.querySelector("#cv"), root = hostEl.attachShadow ? hostEl.attachShadow({ mode: "open" }) : hostEl, ta = host.querySelector("#cc"), touched = false;
  var frozen = T("I: Wie kam es zu deiner Entscheidung für die Pflege?B: Ich wollte schon immer mit Menschen arbeiten, und das Team hat mich getragen.I: Und heute?");
  function draw() {
    root.innerHTML = "<style>" + ta.value.replace(/<\/style/gi, "") + "</style>" + CSS_DOC;
    var txt = root.querySelector("#doc").textContent, ok = txt === frozen;
    host.querySelector("#ci").innerHTML = T('Text von <code>#doc</code>: ') + cpLen(txt) + T(' Zeichen · eingefrorener Text: ') + cpLen(frozen) + T(' Zeichen · <span class="check ') + (ok ? "ok" : "no") + '">' + (ok ? T("identisch ✓") : T("verschieden ✗")) + T("</span><br><span class='muted'>Egal was du mit <code>::before</code> oder <code>content</code> anstellst: Der Text bleibt gleich. Genau deshalb nutzt jellyqda CSS für Segment- und Überlappungsnummern.</span>");
  }
  ta.oninput = function () { draw(); if (!touched) { touched = true; L().markLab("css"); } };
  host.querySelectorAll("#cp .chip").forEach(function (b) { b.onclick = function () { ta.value = CSS_PRESETS[+b.dataset.i][1]; draw(); }; });
  draw();
};
