/* ==========================================================================
   jellyqda drift & play  ·  js/labs/js-konsole.js
   --------------------------------------------------------------------------
   JS-Konsole: JavaScript ausführen, mit jqCpLen, jqT und jqF aus jellyqda.

   Stellt bereit: JQLABS.js, JS_PRESETS
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

var JS_PRESETS = [
  [T("Zeichen zählen"), 'var s = "😀abc";\nconsole.log("JS .length:", s.length);\nconsole.log("jqCpLen:   ", jqCpLen(s));   // so zählt auch R: nchar(s)'],
  [T("Offsets wie in jellyqda"), 'var text = "Ich arbeite gern.";\nvar wort = "arbeite";\nvar start = text.indexOf(wort) + 1;        // 1-basiert\nvar end = start + wort.length - 1;          // inklusive\nconsole.log("start =", start, " end =", end);\nconsole.log(text.slice(start - 1, end));    // zurück in JS-Zählung'],
  [T("Codings filtern"), 'var codings = [\n  {code: "Team", start: 5, end: 30},\n  {code: "Belastung", start: 40, end: 70},\n  {code: "Team", start: 90, end: 120}\n];\nvar team = codings.filter(function (c) { return c.code === "Team"; });\nconsole.log(team.length + " Team-Codings");\nconsole.log(team.map(function (c) { return c.end - c.start + 1; }));'],
  [T("Übersetzen mit jqF"), '// jqT/jqF aus 01-helpers.js, hier mit einem kleinen englischen Katalog\nconsole.log(jqT("Rückgängig"));\nconsole.log(jqF("{0}: {1} ({2})", [jqT("Rückgängig"), "Coding hinzugefügt", "Ctrl+Z"]));\nconsole.log(jqT("Unbekannter Text"));'],
  [T("Fehler abfangen"), 'try {\n  JSON.parse("{kaputt");\n} catch (e) {\n  console.log("Gefangen:", e.message);\n}']
];
LABS.js = function (host) {
  var cat = { "Rückgängig": "Undo", "{0}: {1} ({2})": "{0}: {1} ({2})" };
  host.innerHTML = T('<div class="lab"><h3>JS-Konsole</h3><p class="hint">Der Code läuft direkt in deinem Browser. Verfügbar sind <code>jqCpLen</code>, <code>jqCpToUnit</code>, <code>jqT</code> und <code>jqF</code> aus <code>inst/app/www/js/01-helpers.js</code>. Strg+Enter führt aus.</p>') +
    '<div class="chips" id="jp">' + JS_PRESETS.map(function (p, i) { return '<button type="button" class="chip" data-i="' + i + '">' + esc(p[0]) + "</button>"; }).join("") + "</div>" +
    T('<div class="labsplit" style="margin-top:10px"><div><textarea id="jc" rows="11" spellcheck="false" aria-label="JavaScript-Code">') + esc(JS_PRESETS[0][1]) + T('</textarea><div class="row" style="margin-top:8px"><button class="btn primary" type="button" id="jr">Ausführen</button></div></div><div><div class="eyebrow">Ausgabe</div><div class="out" id="jo" style="margin-top:6px"></div></div></div></div>');
  var ta = host.querySelector("#jc"), out = host.querySelector("#jo");
  function fmt(v) { if (typeof v === "string") return v; try { return JSON.stringify(v); } catch (e) { return String(v); } }
  function run(user) {
    var buf = [];
    var con = { log: function () { buf.push(esc(Array.prototype.map.call(arguments, fmt).join(" "))); } };
    con.error = con.warn = con.info = con.log;
    var jqCpToUnit = function (s, cp) { var i = 0; while (cp > 0 && i < s.length) { var c = s.charCodeAt(i); i += (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) ? 2 : 1; cp--; } return i; };
    var jqT = function (s) { return Object.prototype.hasOwnProperty.call(cat, s) ? cat[s] : s; };
    var jqF = function (s, a) { return jqT(s).replace(/\{(\d+)\}/g, function (m, i) { return a[+i]; }); };
    try {
      var r = new Function("console", "jqCpLen", "jqCpToUnit", "jqT", "jqF", ta.value)(con, cpLen, jqCpToUnit, jqT, jqF);
      if (r !== undefined) buf.push("← " + esc(fmt(r)));
      out.innerHTML = buf.join("\n") || T('<span class="muted">(keine Ausgabe – nutze console.log)</span>');
      if (user) L().markLab("js");
    } catch (e) { out.innerHTML = buf.join("\n") + (buf.length ? "\n" : "") + '<span class="err">' + esc(e.name + ": " + e.message) + "</span>"; }
  }
  host.querySelector("#jr").onclick = function () { run(true); };
  ta.onkeydown = function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(true); } };
  host.querySelectorAll("#jp .chip").forEach(function (b) { b.onclick = function () { ta.value = JS_PRESETS[+b.dataset.i][1]; run(true); }; });
  run(false);
};
