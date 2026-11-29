/* ==========================================================================
   jellyqda drift & play  ·  js/extras/r-konsole.js
   --------------------------------------------------------------------------
   R-Konsole (Idee 2): echtes R im Browser mit webR (R als WebAssembly).
   Läuft offline, sobald webR einmal geladen ist (ca. 30 MB beim ersten Mal).

   Grenzen: jellyqda selbst braucht Pakete mit C-Code (RSQLite, pdftools …)
   und lässt sich hier nicht installieren. Aber einige echte jellyqda-Funktionen
   brauchen nur Basis-R. Die lädt der Knopf „Echte jellyqda-Helfer laden“
   direkt aus dem Quelltext (data/jq-data.js) in die Konsole.

   Hinweis: In der claude.ai-Vorschau blockiert der Browser das Nachladen von
   webR. Lokal (index.html öffnen) und auf GitHub Pages funktioniert es.

   Stellt bereit: vRConsole, R_PRESETS, R_REAL_FNS
   Braucht:       core/* (view, esc, codeBlock, srcLines, fnByName)
   ========================================================================== */
"use strict";

var WEBR_VERSION = "0.5.9";
var WEBR_BASE = "https://cdn.jsdelivr.net/npm/webr@" + WEBR_VERSION + "/dist/";
var webRPromise = null;

// Echte jellyqda-Funktionen, die nur Basis-R brauchen
var R_REAL_FNS = ["%||%", ".union_len", ".ic_stats", ".ic_rating", ".trim_range"];

var R_PRESETS = [
  [T("Vektoren"), 'x <- c(3, 8, 1)\nx * 2\nx[2]\nx[x > 2]\nlength(x)'],
  [T("Text zählen"), T('nchar("Müller")\nnchar("😀abc")   # R zählt das Emoji als 1 Zeichen\nsubstr("Motivation", 1, 4)')],
  [T("Funktion bauen"), 'quadrat <- function(x, plus = 0) {\n  x^2 + plus\n}\nquadrat(3)\nquadrat(3, plus = 1)'],
  [T("1:n-Falle"), T('n <- 0\nfor (i in 1:n) print(i)        # zwei Durchläufe!\nfor (i in seq_len(n)) print(i) # keiner, richtig')],
  [T("Sprecher-Regex"), 'zeilen <- c("[00:00:05] I: Wie kam es dazu?",\n            "Er sagte: Hallo",\n            "B2: Ich weiß nicht.")\nmuster <- "^[ \\t]*(\\\\[?[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?\\\\]?[ \\t]*)?\\\\p{L}[\\\\p{L}\\\\p{N}_-]{0,24}:([ \\t]|$)"\ngrepl(muster, zeilen, perl = TRUE)'],
  [T("Tabelle"), 'codes <- data.frame(label = c("Motivation", "Team", "Belastung"),\n                    n = c(4, 7, 2))\ncodes[codes$n > 3, ]\nnrow(codes)'],
  [T("Echte Helfer benutzen"), T('# Erst „Echte jellyqda-Helfer laden“ drücken!\n.union_len(c(100, 150, 300), c(200, 250, 310))   # 162\nNULL %||% "leer"\n.ic_stats(a = 40, b = 5, c = 5, d = 50)\n.ic_rating(0.72)')]
];

function loadWebR() {
  if (webRPromise) return webRPromise;
  // webr.js ist die Browser-Version (webr.mjs ist für Node gedacht)
  webRPromise = import(WEBR_BASE + "webr.js").then(function (mod) {
    var w = new mod.WebR({ baseUrl: WEBR_BASE, interactive: false });
    return w.init().then(function () { return w; });
  });
  webRPromise.catch(function () { webRPromise = null; });
  return webRPromise;
}
// Quelltext einer jellyqda-Funktion (aus data/jq-data.js), .t() ohne Übersetzung
function realFnSource(name) {
  var f = fnByName(name); if (!f) return "";
  return (srcLines(f.file) || []).slice(f.line - 1, f.end).join("\n");
}
function vRConsole() {
  var el = view(T('<div class="stack"><div><h1 style="margin:0;font-size:28px">R-Konsole</h1><p class="muted" style="margin:2px 0 0">Echtes R in deinem Browser (webR). Probiere die Vorlagen oder schreib eigenen Code. Strg+Enter führt aus.</p></div>') +
    T('<section class="panel stack" style="gap:10px"><div class="row" style="justify-content:space-between"><span id="rs" class="small muted">R ist noch nicht geladen.</span><div class="row"><button class="btn small" type="button" id="rload">R starten</button><button class="btn small" type="button" id="rreal" disabled>Echte jellyqda-Helfer laden</button></div></div>') +
    '<div class="chips" id="rp">' + R_PRESETS.map(function (p, i) { return '<button type="button" class="chip" data-i="' + i + '">' + esc(p[0]) + "</button>"; }).join("") + "</div>" +
    '<div class="labsplit"><div><textarea id="rc" rows="12" spellcheck="false" aria-label="R-Code">' + esc(R_PRESETS[0][1]) + T('</textarea><div class="row" style="margin-top:8px"><button class="btn primary" type="button" id="rrun" disabled>Ausführen</button></div></div><div><div class="eyebrow">Ausgabe</div><div class="out rout" id="ro" style="margin-top:6px"></div></div></div>') +
    T('<details><summary class="small">Welche echten jellyqda-Funktionen laufen hier?</summary><p class="small">') + R_REAL_FNS.map(function (n) { var f = fnByName(n); return f ? '<a href="#fn-' + f.id + '"><code>' + esc(n) + "</code></a>" : "<code>" + esc(n) + "</code>"; }).join(", ") + T(". Sie brauchen nur Basis-R. jellyqda als Ganzes braucht SQLite und andere Pakete mit C-Code und läuft deshalb nur in RStudio.</p></details></section></div>"), "spiele");
  var st = el.querySelector("#rs"), out = el.querySelector("#ro"), ta = el.querySelector("#rc"), runB = el.querySelector("#rrun"), realB = el.querySelector("#rreal"), loadB = el.querySelector("#rload");
  function ready(w) { st.innerHTML = T('<span class="check ok">R läuft.</span> ') + esc(w.version || "webR " + WEBR_VERSION); runB.disabled = false; realB.disabled = false; loadB.hidden = true; }
  function start() {
    loadB.disabled = true; st.textContent = T("Lade R (beim ersten Mal ca. 30 MB, das dauert etwas) …");
    loadWebR().then(ready, function (e) {
      loadB.disabled = false;
      st.innerHTML = T('<span class="check no">R konnte nicht geladen werden.</span>');
      out.innerHTML = '<span class="err">' + esc(e && e.message || e) + T('</span>\n\nDas passiert in der claude.ai-Vorschau, weil sie das Nachladen von webR blockiert, oder wenn du offline bist. Öffne die App lokal (index.html) oder über GitHub Pages, dann klappt es.');
    });
  }
  loadB.onclick = start;
  if (webRPromise) webRPromise.then(ready, function () {});
  function run(code, quiet) {
    return loadWebR().then(function (w) {
      return new w.Shelter().then(function (sh) {
        return sh.captureR(code, { withAutoprint: true, captureStreams: true, captureConditions: false }).then(function (res) {
          if (!quiet) out.innerHTML = res.output.map(function (o) { return o.type === "stderr" ? '<span class="err">' + esc(o.data) + "</span>" : esc(o.data); }).join("\n") || T('<span class="muted">(keine Ausgabe)</span>');
          sh.purge();
          if (!quiet) { S.rRuns = (S.rRuns || 0) + 1; save(); }
        }, function (e) { sh.purge(); if (!quiet) out.innerHTML = T('<span class="err">Fehler: ') + esc(e.message) + "</span>"; });
      });
    });
  }
  runB.onclick = function () { run(ta.value); };
  ta.onkeydown = function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!runB.disabled) run(ta.value); } };
  realB.onclick = function () {
    var code = T(".t <- function(x) x  # Übersetzung hier abgeschaltet\n.lang <- function() \"de\"\n") + R_REAL_FNS.map(realFnSource).join("\n\n");
    run(code, true).then(function () { out.innerHTML = T('<span class="check ok">Geladen:</span> ') + R_REAL_FNS.map(esc).join(", ") + T("\nProbiere die Vorlage „Echte Helfer benutzen“."); });
  };
  el.querySelectorAll("#rp .chip").forEach(function (b) { b.onclick = function () { ta.value = R_PRESETS[+b.dataset.i][1]; }; });
}
